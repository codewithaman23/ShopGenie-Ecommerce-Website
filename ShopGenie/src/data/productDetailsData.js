// Multi-Angle Product Position Engine
// Generates 5 distinct photographic angles/positions for the EXACT SAME product.
// Solves: When user clicks any product, only that exact product is shown across all 5 positions.

/**
 * Generates 5 authentic photographic positions/angles of the exact same product.
 * Supports:
 * 1. Dedicated `product.gallery` array (if 5 distinct photo URLs are already supplied, e.g. from MongoDB)
 * 2. Automated 5-Position Photographic Camera Transform Engine based on product's actual image:
 *    - Angle 1: Studio Front View (Full item centered)
 *    - Angle 2: Opposite Lateral Profile (Horizontal mirror profile)
 *    - Angle 3: Macro Craftsmanship & Logo Detail (Zoom on upper insignia / collar / sensors)
 *    - Angle 4: Base, Sole & Texture Structure (Zoom on lower sole / tread / hemline / ports)
 *    - Angle 5: Dynamic 3D Action Stance (3D perspective tilt & depth)
 */

export function getProductGallery(product) {
  if (!product) return [];

  // 1. If product has an explicit 5-image gallery array (e.g. from MongoDB later), use it directly
  if (
    product.gallery &&
    Array.isArray(product.gallery) &&
    product.gallery.length >= 5
  ) {
    const defaultLabels = [
      "Studio Front View",
      "Opposite Profile",
      "Macro Detail",
      "Base & Foundation",
      "Dynamic 3D Angle",
    ];
    return product.gallery.slice(0, 5).map((url, idx) => ({
      id: idx + 1,
      label: product.galleryLabels?.[idx] || defaultLabels[idx] || `Angle ${idx + 1}`,
      shortLabel: ["Front", "Profile", "Detail", "Base", "3D Angle"][idx] || `View ${idx + 1}`,
      src: url,
      style: { transform: "none" },
      thumbStyle: { transform: "none" },
    }));
  }

  // 2. Base image of the exact product clicked
  const baseImg =
    product.image ||
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85";

  const cat = (product.category || "").toLowerCase();
  const name = (product.name || "").toLowerCase();

  const isFootwear =
    cat.includes("shoe") ||
    cat.includes("footwear") ||
    cat.includes("sneaker") ||
    name.includes("shoe") ||
    name.includes("sneaker") ||
    name.includes("pulse") ||
    name.includes("runner") ||
    name.includes("suede") ||
    name.includes("trainer");

  const isApparel =
    cat.includes("cloth") ||
    cat.includes("apparel") ||
    cat.includes("t-shirt") ||
    cat.includes("hoodie") ||
    cat.includes("coat") ||
    cat.includes("dress") ||
    cat.includes("trouser") ||
    cat.includes("jacket") ||
    name.includes("tee") ||
    name.includes("shirt") ||
    name.includes("hoodie") ||
    name.includes("coat") ||
    name.includes("dress") ||
    name.includes("fleece");

  const isTech =
    cat.includes("tech") ||
    cat.includes("phone") ||
    cat.includes("audio") ||
    cat.includes("watch") ||
    cat.includes("headphone") ||
    cat.includes("camera") ||
    name.includes("iphone") ||
    name.includes("galaxy") ||
    name.includes("airpods") ||
    name.includes("watch") ||
    name.includes("playstation") ||
    name.includes("headphone") ||
    name.includes("earbuds");

  if (isFootwear) {
    return [
      {
        id: 1,
        label: "Studio Front View",
        shortLabel: "Front View",
        src: baseImg,
        style: { transform: "scale(1)", transformOrigin: "center center" },
        thumbStyle: { transform: "scale(1)" },
      },
      {
        id: 2,
        label: "Opposite Lateral Profile",
        shortLabel: "Opposite Side",
        src: baseImg,
        style: { transform: "scaleX(-1)", transformOrigin: "center center" },
        thumbStyle: { transform: "scaleX(-1)" },
      },
      {
        id: 3,
        label: "Upper & Logo Craftsmanship",
        shortLabel: "Logo Detail",
        src: baseImg,
        style: {
          transform: "scale(2.05) translate(12%, 10%)",
          transformOrigin: "center center",
        },
        thumbStyle: { transform: "scale(2) translate(12%, 10%)" },
      },
      {
        id: 4,
        label: "Sole & Tread Cushioning",
        shortLabel: "Sole Grip",
        src: baseImg,
        style: {
          transform: "scale(2.1) translate(-12%, -14%)",
          transformOrigin: "center center",
        },
        thumbStyle: { transform: "scale(2) translate(-12%, -14%)" },
      },
      {
        id: 5,
        label: "Dynamic 3D Action Stance",
        shortLabel: "3D Angle",
        src: baseImg,
        style: {
          transform: "perspective(850px) rotateY(-12deg) rotateX(6deg) scale(1.08)",
          transformOrigin: "center center",
        },
        thumbStyle: {
          transform: "perspective(500px) rotateY(-12deg) rotateX(6deg) scale(1.08)",
        },
      },
    ];
  }

  if (isApparel) {
    return [
      {
        id: 1,
        label: "Full Front Runway Silhouette",
        shortLabel: "Front View",
        src: baseImg,
        style: { transform: "scale(1)", transformOrigin: "center center" },
        thumbStyle: { transform: "scale(1)" },
      },
      {
        id: 2,
        label: "Opposite Profile Silhouette",
        shortLabel: "Opposite Side",
        src: baseImg,
        style: { transform: "scaleX(-1)", transformOrigin: "center center" },
        thumbStyle: { transform: "scaleX(-1)" },
      },
      {
        id: 3,
        label: "Collar & Chest Craftsmanship",
        shortLabel: "Collar Detail",
        src: baseImg,
        style: {
          transform: "scale(2.1) translate(0%, 18%)",
          transformOrigin: "center center",
        },
        thumbStyle: { transform: "scale(2) translate(0%, 18%)" },
      },
      {
        id: 4,
        label: "Fabric Weave & Hemline Detail",
        shortLabel: "Fabric Texture",
        src: baseImg,
        style: {
          transform: "scale(2.1) translate(0%, -18%)",
          transformOrigin: "center center",
        },
        thumbStyle: { transform: "scale(2) translate(0%, -18%)" },
      },
      {
        id: 5,
        label: "Dynamic 3D Draped Stance",
        shortLabel: "3D Angle",
        src: baseImg,
        style: {
          transform: "perspective(850px) rotateY(-8deg) rotateX(4deg) scale(1.06)",
          transformOrigin: "center center",
        },
        thumbStyle: {
          transform: "perspective(500px) rotateY(-8deg) rotateX(4deg) scale(1.06)",
        },
      },
    ];
  }

  if (isTech) {
    return [
      {
        id: 1,
        label: "Showcase Frontal View",
        shortLabel: "Front View",
        src: baseImg,
        style: { transform: "scale(1)", transformOrigin: "center center" },
        thumbStyle: { transform: "scale(1)" },
      },
      {
        id: 2,
        label: "Opposite Lateral Profile",
        shortLabel: "Opposite Side",
        src: baseImg,
        style: { transform: "scaleX(-1)", transformOrigin: "center center" },
        thumbStyle: { transform: "scaleX(-1)" },
      },
      {
        id: 3,
        label: "Sensor & Module Macro Zoom",
        shortLabel: "Module Detail",
        src: baseImg,
        style: {
          transform: "scale(2.2) translate(14%, 12%)",
          transformOrigin: "center center",
        },
        thumbStyle: { transform: "scale(2.1) translate(14%, 12%)" },
      },
      {
        id: 4,
        label: "Chassis & Hardware Craftsmanship",
        shortLabel: "Hardware Detail",
        src: baseImg,
        style: {
          transform: "scale(2.2) translate(-10%, -15%)",
          transformOrigin: "center center",
        },
        thumbStyle: { transform: "scale(2.1) translate(-10%, -15%)" },
      },
      {
        id: 5,
        label: "Ergonomic 3D Display Stance",
        shortLabel: "3D Angle",
        src: baseImg,
        style: {
          transform: "perspective(850px) rotateY(-10deg) rotateX(5deg) scale(1.08)",
          transformOrigin: "center center",
        },
        thumbStyle: {
          transform: "perspective(500px) rotateY(-10deg) rotateX(5deg) scale(1.08)",
        },
      },
    ];
  }

  // Universal Default for Accessories, Bags, Home, Beauty, etc.
  return [
    {
      id: 1,
      label: "Full Front View",
      shortLabel: "Front View",
      src: baseImg,
      style: { transform: "scale(1)", transformOrigin: "center center" },
      thumbStyle: { transform: "scale(1)" },
    },
    {
      id: 2,
      label: "Opposite Profile",
      shortLabel: "Opposite Side",
      src: baseImg,
      style: { transform: "scaleX(-1)", transformOrigin: "center center" },
      thumbStyle: { transform: "scaleX(-1)" },
    },
    {
      id: 3,
      label: "Hardware & Texture Closeup",
      shortLabel: "Texture Detail",
      src: baseImg,
      style: {
        transform: "scale(2.2) translate(10%, 12%)",
        transformOrigin: "center center",
      },
      thumbStyle: { transform: "scale(2.1) translate(10%, 12%)" },
    },
    {
      id: 4,
      label: "Base & Stitching Foundation",
      shortLabel: "Base Detail",
      src: baseImg,
      style: {
        transform: "scale(2.2) translate(-10%, -14%)",
        transformOrigin: "center center",
      },
      thumbStyle: { transform: "scale(2.1) translate(-10%, -14%)" },
    },
    {
      id: 5,
      label: "Elevated 3D Showcase Angle",
      shortLabel: "3D Angle",
      src: baseImg,
      style: {
        transform: "perspective(850px) rotateY(-10deg) rotateX(6deg) scale(1.08)",
        transformOrigin: "center center",
      },
      thumbStyle: {
        transform: "perspective(500px) rotateY(-10deg) rotateX(6deg) scale(1.08)",
      },
    },
  ];
}

export const ANGLE_LABELS = [
  "Studio Front View",
  "Opposite Lateral Profile",
  "Macro Detail & Logo",
  "Base & Sole Structure",
  "Dynamic 3D Action Stance",
];
