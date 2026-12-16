import './AnnouncementBar.css';

// Candy Rack announcement bar at the top of the slide cart body, with the default settings
// (Figma "3.12 Admin - Announcement Bar (SC Settings Page)", 18280:33695).
//   text – the message
export function AnnouncementBar({ text = 'Secure cart—shop with confidence.' }) {
  return (
    <div className="sf-AnnouncementBar">
      <p className="sf-AnnouncementBar__text">{text}</p>
    </div>
  );
}
