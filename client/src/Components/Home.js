import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "reactstrap";
import { getItems } from "../Features/ItemSlice";
import { distanceKm } from "../utils/distance";
import { isOnCampus, outsideMessage } from "../utils/campus";
import { reverseGeocode } from "../utils/geocode";
import ItemCard from "./ItemCard";
import ItemsMap from "./ItemsMap";
import Fab from "./Fab";

const Home = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.items.items);
  const status = useSelector((state) => state.items.status);

  const [mode, setMode] = useState("map"); // "map" or "list"
  const [userPos, setUserPos] = useState(null); // [lat, lng] of the user
  const [geoMsg, setGeoMsg] = useState("");

  //load all the items from the server
  useEffect(() => {
    dispatch(getItems());
  }, [dispatch]);

  // Location-based service: ask the browser for the user's position
  const locateMe = () => {
    if (!("geolocation" in navigator)) {
      setGeoMsg("Geolocation is not supported by this browser.");
      return;
    }
    setGeoMsg("Getting your location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = [pos.coords.latitude, pos.coords.longitude];
        if (!isOnCampus(point, pos.coords.accuracy)) {
          // the app is only for the Shinas area
          setGeoMsg(outsideMessage(point, pos.coords.accuracy));
          return;
        }
        setUserPos(point);
        setGeoMsg("Showing items closest to you first.");
        // OpenCage reverse geocoding (Activity 11): show where the user is
        reverseGeocode(point)
          .then((info) => setGeoMsg(`Showing items closest to you first. You are in: ${info.text}`))
          .catch(() => {}); // no key or no answer: the list still works
      },
      () => setGeoMsg("Permission denied or location unavailable."),
    );
  };

  // distance from the user to each item (null when unknown)
  const withDistance = useMemo(
    () =>
      items.map((it) => ({
        item: it,
        distance:
          userPos && Number.isFinite(it.lat) && Number.isFinite(it.lng)
            ? distanceKm(userPos, [it.lat, it.lng])
            : null,
      })),
    [items, userPos],
  );

  // nearest first when the user location is known
  const sorted = useMemo(() => {
    if (!userPos) return withDistance;
    return [...withDistance].sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
  }, [withDistance, userPos]);

  return (
    <>
      <h1 className="lf-title">Recent Reports</h1>
      <p className="lf-sub">Browse items lost or found around campus.</p>

      <div className="lf-toolbar">
        <div className="lf-toggle" role="tablist">
          <button className={mode === "map" ? "active" : ""} onClick={() => setMode("map")}>
            Map View
          </button>
          <button className={mode === "list" ? "active" : ""} onClick={() => setMode("list")}>
            List View
          </button>
        </div>
        <Button size="sm" color="primary" outline onClick={locateMe} className="mb-3">
          🧭 Items near me
        </Button>
      </div>
      {geoMsg && <p className="lf-geo-msg">{geoMsg}</p>}

      {status === "loading" && items.length === 0 ? (
        <div className="lf-empty">Loading items…</div>
      ) : mode === "map" ? (
        <ItemsMap items={items} userPos={userPos} />
      ) : (
        <div className="lf-cards">
          {sorted.length ? (
            sorted.map(({ item, distance }) => (
              <ItemCard key={item._id} item={item} distance={distance} />
            ))
          ) : (
            <div className="lf-empty">No reports yet. Tap + to add the first one.</div>
          )}
        </div>
      )}

      <Fab />
    </>
  );
};

export default Home;
