import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";
import { formatLocalTimeIST } from "../utils/timeUtils.js";

/**
 * Configure Passport with Google OAuth 2.0 Strategy
 */
export const configurePassport = () => {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL =
    process.env.GOOGLE_CALLBACK_URL ||
    "http://localhost:5000/auth/google/callback";

  if (!clientID || !clientSecret) {
    console.warn(
      "⚠️ [Google OAuth] GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing in .env. Google OAuth routes will not function until configured."
    );
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID,
        clientSecret,
        callbackURL,
        scope: ["profile", "email"],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // 1. Extract profile information from Google
          const googleId = profile.id;
          const email =
            profile.emails && profile.emails.length > 0
              ? profile.emails[0].value.toLowerCase().trim()
              : null;
          const name = profile.displayName || "Google User";
          const avatar =
            profile.photos && profile.photos.length > 0
              ? profile.photos[0].value
              : "";

          if (!email) {
            return done(new Error("No email associated with this Google account"), null);
          }

          // 2. Check MongoDB to see if user with that email already exists
          let user = await User.findOne({ email });

          if (user) {
            // 3. Atomically update googleId, authProvider, and login tracking in MongoDB
            const now = new Date();
            const localTime = formatLocalTimeIST(now);
            const updatedUser = await User.findByIdAndUpdate(
              user._id,
              {
                $set: {
                  googleId: user.googleId || googleId,
                  authProvider: user.authProvider === "local" ? "both" : user.authProvider,
                  avatar: user.avatar || avatar || "",
                  lastLoginAt: now,
                  lastLoginLocal: localTime,
                  lastLoginMethod: "google",
                  ...(user.createdAtLocal ? {} : { createdAtLocal: formatLocalTimeIST(user.createdAt || now) }),
                },
                $inc: { loginCount: 1 },
                $push: {
                  loginHistory: {
                    $each: [{ method: "google", timeLocal: localTime, timeUTC: now }],
                    $position: 0,
                    $slice: 10,
                  },
                },
              },
              { new: true }
            );

            return done(null, updatedUser);
          }

          // 4. If user does NOT exist: automatically create new user
          const now = new Date();
          const localTime = formatLocalTimeIST(now);
          user = await User.create({
            name,
            email,
            googleId,
            authProvider: "google",
            avatar,
            password: null, // No password for Google OAuth users
            lastLoginAt: now,
            lastLoginLocal: localTime,
            createdAtLocal: localTime,
            loginCount: 1,
            lastLoginMethod: "google",
            loginHistory: [{ method: "google", timeLocal: localTime, timeUTC: now }],
          });

          return done(null, user);
        } catch (error) {
          console.error("❌ Google Strategy Error:", error);
          return done(error, null);
        }
      }
    )
  );

  // Passport session serializers (if using sessions)
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).select("-password");
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};

export default configurePassport;
