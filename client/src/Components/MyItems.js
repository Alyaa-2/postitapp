import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Badge } from "reactstrap";
import { deleteItem, getItems } from "../Features/ItemSlice";
import { getMyMessages } from "../Features/MessageSlice";
import { formatDate } from "../utils/format";
import { useToast } from "./Toast";
import ItemCard from "./ItemCard";

// Items posted by the logged-in user, with Edit and Delete buttons.
// Under each item the owner also sees the contact messages other users sent them
// through the "Contact me" button on the item details page (Activity 7 - Post Message).
const MyItems = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const email = useSelector((state) => state.users.user.email);
  const items = useSelector((state) => state.items.items);
  const messages = useSelector((state) => state.messages.messages);

  useEffect(() => {
    dispatch(getItems());
    if (email) dispatch(getMyMessages(email));
  }, [dispatch, email]);

  const mine = items.filter((i) => i.email === email);

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await dispatch(deleteItem(item._id)).unwrap();
      toast("Item deleted");
    } catch (err) {
      toast("Could not delete the item");
    }
  };

  // messages that belong to a given item
  const msgsFor = (itemId) => messages.filter((m) => String(m.item) === String(itemId));

  return (
    <>
      <h1 className="lf-title">My Items</h1>
      <p className="lf-sub">Manage the reports you've posted and read the messages other users sent you.</p>
      <div className="lf-cards">
        {mine.length ? (
          mine.map((item) => {
            const itemMsgs = msgsFor(item._id);
            return (
              <div key={item._id} className="lf-my-item">
                <ItemCard
                  item={item}
                  withActions
                  onEdit={() => navigate(`/edit/${item._id}`)}
                  onDelete={handleDelete}
                />
                {itemMsgs.length > 0 && (
                  <div className="lf-item-msgs">
                    <h4>
                      Messages <Badge pill color="primary">{itemMsgs.length}</Badge>
                    </h4>
                    <ul>
                      {itemMsgs.map((m) => (
                        <li key={m._id}>
                          <div className="lf-msg-head">
                            <strong>{m.fromName}</strong>
                            <span className="lf-msg-email"> · {m.fromEmail}</span>
                            <span className="lf-msg-date"> · {formatDate(m.createdAt)}</span>
                          </div>
                          <p className="lf-msg-body mb-0">{m.msg}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="lf-empty">You haven't posted anything yet.</div>
        )}
      </div>
    </>
  );
};

export default MyItems;
