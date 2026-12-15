import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { Badge, Button, Modal, ModalHeader, ModalBody, ModalFooter, Label } from "reactstrap";
import "leaflet/dist/leaflet.css";
import { deleteItem, getItems, updateItem } from "../Features/ItemSlice";
import { saveMessage } from "../Features/MessageSlice";
import { CATEGORY_ICONS } from "../utils/categories";
import { formatDate } from "../utils/format";
import { foundIcon, lostIcon } from "../utils/mapIcons";
import { useToast } from "./Toast";

// Details page of one lost / found item.
// The "Contact me" button opens an in-app form (Activity 7 - Post Message pattern).
// The message is saved in MongoDB and the item's owner reads it on the "My Items" page.
// No real email is sent.
const ItemDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const user = useSelector((state) => state.users.user);
  const email = user.email;
  const items = useSelector((state) => state.items.items);
  const status = useSelector((state) => state.items.status);

  // contact form state
  const [showContact, setShowContact] = useState(false);
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cMsg, setCMsg] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    dispatch(getItems());
  }, [dispatch]);

  const it = items.find((i) => i._id === id);

  // prefill the contact form with the logged-in user's details when the modal opens
  useEffect(() => {
    if (showContact) {
      setCName(user.name || "");
      setCEmail(user.email || "");
      setCMsg("");
    }
  }, [showContact, user]);

  if (!it) {
    return (
      <>
        <Button size="sm" color="primary" outline onClick={() => navigate(-1)}>← Back</Button>
        <div className="lf-empty mt-3">
          {status === "loading" || status === "idle" ? "Loading…" : "This item was not found."}
        </div>
      </>
    );
  }

  const lost = it.status === "Lost";
  const cls = lost ? "lost" : "found";
  const mine = it.email === email;
  const hasCoords = Number.isFinite(it.lat) && Number.isFinite(it.lng);

  const facts = [
    ["Category", it.category],
    [lost ? "Date lost" : "Date found", formatDate(it.date)],
    ["Approx. time", it.time || "—"],
    [lost ? "Last seen at" : "Found at", it.location],
    ...(it.address ? [["Area (OpenCage)", it.address]] : []),
    ["Reported by", it.reportedBy || "Anonymous"],
    lost
      ? ["Contact", it.contact || "—"]
      : ["Currently held at", it.held || "Campus Security Office"],
  ];

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${it.title}"?`)) return;
    try {
      await dispatch(deleteItem(it._id)).unwrap();
      toast("Item deleted");
      navigate("/");
    } catch (err) {
      toast("Could not delete the item");
    }
  };

  // UPDATE: mark the item as returned to its owner (resolved = true)
  const handleResolve = async () => {
    try {
      await dispatch(updateItem({ id: it._id, resolved: true })).unwrap();
      toast("Marked as resolved");
    } catch (err) {
      toast("Could not update the item");
    }
  };

  // CREATE: send a contact message to the item's owner (saved in MongoDB, no email sent)
  const handleSend = async () => {
    if (!cName.trim() || !cEmail.trim() || !cMsg.trim()) {
      toast("Please fill in your name, email and the message");
      return;
    }
    setSending(true);
    try {
      await dispatch(
        saveMessage({
          item: it._id,
          ownerEmail: it.email, // the server re-reads the real owner from the DB
          fromName: cName.trim(),
          fromEmail: cEmail.trim(),
          msg: cMsg.trim(),
        }),
      ).unwrap();
      toast("Message sent to the owner");
      setShowContact(false);
    } catch (err) {
      toast(typeof err === "string" ? err : "Could not send the message");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Button size="sm" color="primary" outline onClick={() => navigate(-1)}>← Back</Button>

      <div className="lf-detail">
        <div className="lf-detail-img">{CATEGORY_ICONS[it.category] || "🎒"}</div>
        <div>
          <div className="lf-card-top">
            <h1 className="lf-title" style={{ margin: 0 }}>{it.title}</h1>
            <div className="lf-badges">
              {it.resolved && <Badge pill color="secondary">Resolved</Badge>}
              <Badge pill color={lost ? "danger" : "success"}>{it.status}</Badge>
            </div>
          </div>
          <span className="lf-tag">{it.category}</span>
          <div className={`lf-banner ${cls}`}>
            {lost
              ? "The owner is looking for this item. If you've seen it, please get in touch."
              : "This item is safe and waiting for its owner. Bring proof of ownership to claim it."}
          </div>

          <h3>Description</h3>
          <p>{it.desc || "No description provided."}</p>
          {it.marks && (
            <>
              <h3>Identifying details</h3>
              <p>{it.marks}</p>
            </>
          )}

          <dl className="lf-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          {hasCoords && (
            <>
              <h3>{lost ? "Last seen location" : "Found location"}</h3>
              <MapContainer
                key={it._id}
                className="lf-map mini"
                center={[it.lat, it.lng]}
                zoom={17}
                dragging={false}
                zoomControl={false}
                scrollWheelZoom={false}
                doubleClickZoom={false}
                touchZoom={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[it.lat, it.lng]} icon={lost ? lostIcon : foundIcon} />
              </MapContainer>
            </>
          )}

          <div className="lf-detail-actions">
            {mine ? (
              <>
                <Button color="primary" outline onClick={() => navigate(`/edit/${it._id}`)}>Edit</Button>
                {!it.resolved && (
                  <Button color="primary" onClick={handleResolve}>Mark as resolved</Button>
                )}
                <Button color="danger" outline onClick={handleDelete}>Delete</Button>
              </>
            ) : lost ? (
              <>
                <Button color="primary" onClick={() => toast("Thanks! The owner has been notified.")}>
                  I found this item
                </Button>
                {/* Contact me: opens the in-app form, the message is saved to MongoDB */}
                <Button color="primary" outline onClick={() => setShowContact(true)}>
                  Contact owner
                </Button>
              </>
            ) : (
              <>
                <Button
                  color="primary"
                  onClick={() => toast(`Claim sent. Bring your ID to ${it.held || "Campus Security"}`)}
                >
                  This is mine — Claim
                </Button>
                <Button color="primary" outline onClick={() => setShowContact(true)}>
                  Contact finder
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* In-app contact form (Activity 7 - Post Message pattern) */}
      <Modal isOpen={showContact} toggle={() => setShowContact(false)}>
        <ModalHeader toggle={() => setShowContact(false)}>
          {lost ? "Contact the owner" : "Contact the finder"}
        </ModalHeader>
        <ModalBody>
          <p className="lf-sub mb-3">
            Your message is saved in the app and shown to the {lost ? "owner" : "finder"} on their
            "My Items" page. No email is sent.
          </p>
          <div className="mb-2">
            <Label for="cName" className="form-label">Your name</Label>
            <input
              id="cName"
              className="form-control"
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="mb-2">
            <Label for="cEmail" className="form-label">Your email</Label>
            <input
              id="cEmail"
              type="email"
              className="form-control"
              value={cEmail}
              onChange={(e) => setCEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="mb-2">
            <Label for="cMsg" className="form-label">Message</Label>
            <textarea
              id="cMsg"
              rows={4}
              className="form-control"
              value={cMsg}
              onChange={(e) => setCMsg(e.target.value)}
              placeholder={
                lost
                  ? "e.g. I think I saw your item near the library this morning."
                  : "e.g. I lost a phone like this. I can come and prove it is mine."
              }
            />
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={handleSend} disabled={sending}>
            {sending ? "Sending…" : "Send"}
          </Button>
          <Button color="primary" outline onClick={() => setShowContact(false)}>Cancel</Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default ItemDetail;
