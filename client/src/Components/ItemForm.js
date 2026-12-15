import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Form, Label } from "reactstrap";
import { getItems, saveItem, updateItem } from "../Features/ItemSlice";
import { itemSchemaValidation } from "../Validations/ItemValidations";
import { CATEGORIES } from "../utils/categories";
import { useToast } from "./Toast";
import LocationPicker from "./LocationPicker";

const todayStr = () => new Date().toISOString().slice(0, 10);

// One form for both adding (/add) and editing (/edit/:id) an item
const ItemForm = () => {
  const { id } = useParams(); // only present on /edit/:id
  const isEdit = Boolean(id);
  const [params] = useSearchParams(); // /add?status=Found preselects "Found"
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const user = useSelector((state) => state.users.user);
  const items = useSelector((state) => state.items.items);
  const item = items.find((i) => i._id === id);

  const [position, setPosition] = useState(null); // [lat, lng] picked on the map
  const [showMap, setShowMap] = useState(false);
  const [address, setAddress] = useState(""); // place name from OpenCage
  const [locError, setLocError] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(itemSchemaValidation),
    defaultValues: {
      title: "",
      desc: "",
      category: CATEGORIES[0],
      status: params.get("status") === "Found" ? "Found" : "Lost",
      location: "",
      date: todayStr(),
      time: "",
      marks: "",
      contact: user.email || "",
      held: "",
    },
  });
  const status = watch("status");

  // when editing: make sure the items are loaded, then fill the form
  useEffect(() => {
    if (isEdit && items.length === 0) dispatch(getItems());
  }, [isEdit, items.length, dispatch]);

  useEffect(() => {
    if (isEdit && item) {
      reset({
        title: item.title,
        desc: item.desc || "",
        category: item.category,
        status: item.status,
        location: item.location,
        date: item.date ? item.date.slice(0, 10) : todayStr(),
        time: item.time || "",
        marks: item.marks || "",
        contact: item.contact || user.email || "",
        held: item.held || "",
      });
      if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
        setPosition([item.lat, item.lng]);
      }
      setAddress(item.address || "");
    }
  }, [isEdit, item, reset, user.email]);

  const onSubmit = async (data) => {
    setServerError("");
    if (!position) {
      setLocError("Please pick the location on the map.");
      return;
    }
    const payload = { ...data, lat: position[0], lng: position[1], address };
    try {
      if (isEdit) {
        await dispatch(updateItem({ id, ...payload })).unwrap(); // UPDATE
        toast("Item updated");
        navigate("/my-items");
      } else {
        // CREATE: the owner is the logged-in user
        await dispatch(
          saveItem({ ...payload, email: user.email, reportedBy: user.name }),
        ).unwrap();
        toast("Item submitted!");
        navigate("/");
      }
    } catch (err) {
      setServerError(typeof err === "string" ? err : "Something went wrong");
    }
  };

  // editing an item that does not exist (e.g. wrong link)
  if (isEdit && !item && items.length > 0) {
    return <div className="lf-empty">This item was not found.</div>;
  }

  return (
    <>
      <h1 className="lf-title">{isEdit ? "Edit Item" : "Report an Item"}</h1>
      <p className="lf-sub">Fill in the details so others can help.</p>

      <Form className="lf-form-card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Label for="title" className="form-label">Title</Label>
        <input id="title" className="form-control" placeholder="e.g. Blue Water Bottle" {...register("title")} />
        <p className="lf-error">{errors.title?.message}</p>

        <Label for="desc" className="form-label">Description</Label>
        <textarea id="desc" rows={3} className="form-control" placeholder="Color, brand, distinguishing marks…" {...register("desc")} />
        <p className="lf-error">{errors.desc?.message}</p>

        <Label for="category" className="form-label">Category</Label>
        <select id="category" className="form-select" {...register("category")}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <Label className="form-label">Status</Label>
        <div className="lf-radios">
          <label className="lf-radio">
            <input type="radio" value="Lost" {...register("status")} />
            <span className="r-lost">Lost</span>
          </label>
          <label className="lf-radio">
            <input type="radio" value="Found" {...register("status")} />
            <span className="r-found">Found</span>
          </label>
        </div>

        <div className="lf-two-cols">
          <div>
            <Label for="date" className="form-label">Date {status === "Lost" ? "lost" : "found"}</Label>
            <input id="date" type="date" max={todayStr()} className="form-control" {...register("date")} />
            <p className="lf-error">{errors.date?.message}</p>
          </div>
          <div>
            <Label for="time" className="form-label">Approx. time</Label>
            <input id="time" type="time" className="form-control" {...register("time")} />
          </div>
        </div>

        <Label for="location" className="form-label">Place</Label>
        <input id="location" className="form-control" placeholder="e.g. Library, 2nd Floor" {...register("location")} />
        <p className="lf-error">{errors.location?.message}</p>

        <Label className="form-label">Location on the map</Label>
        <div>
          <Button type="button" color="primary" outline onClick={() => setShowMap((s) => !s)}>
            📍 {position ? "Change location on map" : "Pick Location on Map"}
          </Button>
        </div>
        {showMap && (
          <LocationPicker
            position={position}
            onAddress={setAddress}
            onChange={(p) => {
              setPosition(p);
              setLocError("");
            }}
          />
        )}
        {position && (
          <p className="lf-loc-chosen">
            ✓ Location selected: {position[0].toFixed(5)}, {position[1].toFixed(5)}
            {address && <> · 📌 {address}</>}
          </p>
        )}
        {locError && <p className="lf-error">{locError}</p>}

        <Label for="marks" className="form-label">Identifying details</Label>
        <input id="marks" className="form-control" placeholder="Scratches, stickers, contents…" {...register("marks")} />
        <p className="lf-error">{errors.marks?.message}</p>

        <Label for="contact" className="form-label">Contact email</Label>
        <input id="contact" type="email" className="form-control" {...register("contact")} />
        <p className="lf-error">{errors.contact?.message}</p>

        {status === "Found" && (
          <>
            <Label for="held" className="form-label">Currently held at</Label>
            <input id="held" className="form-control" placeholder="e.g. Campus Security Office" {...register("held")} />
            <p className="lf-error">{errors.held?.message}</p>
          </>
        )}

        {serverError && <div className="lf-server-error">{serverError}</div>}

        <div className="lf-form-actions">
          <Button type="submit" color="primary" disabled={isSubmitting}>Submit</Button>
          <Button type="button" color="primary" outline onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </Form>
    </>
  );
};

export default ItemForm;
