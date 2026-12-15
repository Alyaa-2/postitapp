import { describe, it, expect } from "vitest";
import itemsReducer, { getItems, saveItem, deleteItem } from "../src/Features/ItemSlice";

const first = { _id: "1", title: "Black iPhone 13" };
const second = { _id: "2", title: "Student ID Card" };

// Redux Toolkit: the reducers that handle the results of the server calls
describe("ItemSlice", () => {
  it("should store the items when getItems succeeds", () => {
    const state = itemsReducer(undefined, getItems.fulfilled([first, second], "request-id"));
    expect(state.items).toHaveLength(2);
    expect(state.status).toBe("succeeded");
  });

  it("should add a new item at the beginning when saveItem succeeds", () => {
    const start = { items: [first], status: "idle", error: null };
    const state = itemsReducer(start, saveItem.fulfilled(second, "request-id", {}));
    expect(state.items[0].title).toBe("Student ID Card");
    expect(state.items).toHaveLength(2);
  });

  it("should remove the item when deleteItem succeeds", () => {
    const start = { items: [first, second], status: "idle", error: null };
    const state = itemsReducer(start, deleteItem.fulfilled("1", "request-id", "1"));
    expect(state.items).toHaveLength(1);
    expect(state.items[0]._id).toBe("2");
  });
});
