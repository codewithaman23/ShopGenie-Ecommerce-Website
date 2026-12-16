import "./AnnouncementBar.css";

function AnnouncementBar({ onExploreDeals }) {
  return (
    <div className="announcement-bar">
      <div className="announcement-content">
        <span>Special weekend sale: Free delivery on orders above ₹999.</span>
        <button
          type="button"
          className="announcement-link"
          onClick={onExploreDeals}
        >
          Shop now →
        </button>
      </div>
    </div>
  );
}

export default AnnouncementBar;
