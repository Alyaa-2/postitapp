import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Label } from "reactstrap";
import { getItems } from "../Features/ItemSlice";
import { CATEGORIES } from "../utils/categories";
import { isInList } from "../utils/expiry"; // expired items are hidden from the public lists
import ItemCard from "./ItemCard";
import Fab from "./Fab";

// Used for both the Lost page (status="Lost") and the Found page (status="Found").
// An item is shown here only during its list period: Lost items for 30 days, Found items
// for 7 days. After that the item is still in the database and on "My Items" (with an
// Expired badge), but it is hidden from this public list.
const ItemList = ({ status }) => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.items.items);
  const [category, setCategory] = useState("All");
  const isLost = status === "Lost";

  useEffect(() => {
    dispatch(getItems());
  }, [dispatch]);

  const list = items.filter(
    (i) => i.status === status && isInList(i) && (category === "All" || i.category === category),
  );

  return (
    <>
      <h1 className="lf-title">{isLost ? "Lost Items" : "Found Items"}</h1>
      <p className="lf-sub">
        {isLost
          ? "Items students are looking for. Seen one? Open it and get in touch."
          : "Items found on campus, waiting for their owners."}
      </p>

      <div className="lf-filters">
        <Label for="category">Category</Label>
        <select
          id="category"
          className="form-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="lf-cards">
        {list.length ? (
          list.map((item) => <ItemCard key={item._id} item={item} />)
        ) : (
          <div className="lf-empty">No {status.toLowerCase()} items in this category.</div>
        )}
      </div>

      <Fab status={status} />
    </>
  );
};

export default ItemList;
