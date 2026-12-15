import { Badge, Button } from "reactstrap";
import { useNavigate } from "react-router-dom";
import { CATEGORY_ICONS } from "../utils/categories";
import { formatDate } from "../utils/format";
import { formatDistance } from "../utils/distance";
import { isExpired } from "../utils/expiry";

// One lost / found item shown as a card.
// withActions -> shows Edit / Delete buttons (used on the My Items page)
// distance    -> distance in km from the user (only when the user shared the location)
const ItemCard = ({ item, withActions = false, distance = null, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const isLost = item.status === "Lost";
  const open = () => navigate(`/item/${item._id}`);
  // an item past its list period (Lost: 30 days, Found: 7 days) is flagged as Expired.
  // It is kept in the database and shown on "My Items", but hidden from the public lists.
  const expired = isExpired(item, "list");

  return (
    <article
      className="lf-card"
      onClick={open}
      onKeyDown={(e) => e.key === "Enter" && open()}
      role="link"
      tabIndex={0}
    >
      <div className="lf-thumb">{CATEGORY_ICONS[item.category] || "🎒"}</div>
      <div className="lf-card-body">
        <div className="lf-card-top">
          <h3>{item.title}</h3>
          <div className="lf-badges">
            {expired && <Badge pill color="warning">Expired</Badge>}
            {item.resolved && <Badge pill color="secondary">Resolved</Badge>}
            <Badge pill color={isLost ? "danger" : "success"}>{item.status}</Badge>
          </div>
        </div>
        <span className="lf-tag">{item.category}</span>
        <div className="lf-meta">
          <span>📍 {item.location}</span>
          <span>🗓 {formatDate(item.date)}</span>
          {distance !== null && <span>🧭 {formatDistance(distance)} away</span>}
        </div>
        {withActions && (
          <div className="lf-card-actions">
            <Button
              size="sm"
              color="primary"
              outline
              onClick={(e) => {
                e.stopPropagation(); // do not open the details page
                onEdit && onEdit(item);
              }}
            >
              Edit
            </Button>
            <Button
              size="sm"
              color="danger"
              outline
              onClick={(e) => {
                e.stopPropagation();
                onDelete && onDelete(item);
              }}
            >
              Delete
            </Button>
          </div>
        )}
      </div>
    </article>
  );
};

export default ItemCard;
