import { describe, it, expect } from "vitest";
import messagesReducer, { saveMessage, getMyMessages } from "../src/Features/MessageSlice";

const first = { _id: "m1", item: "i1", fromName: "Sara", fromEmail: "sara@u.edu", msg: "Hi" };
const second = { _id: "m2", item: "i1", fromName: "Ali", fromEmail: "ali@u.edu", msg: "Mine?" };

// Activity 7 - Post Message pattern: the reducers that handle the results of the server
// calls for the "Contact me" feature.
describe("MessageSlice", () => {
  it("should add a new message at the beginning when saveMessage succeeds", () => {
    const start = { messages: [first], status: "idle", error: null };
    const state = messagesReducer(start, saveMessage.fulfilled(second, "request-id", {}));
    expect(state.messages[0].fromName).toBe("Ali"); // newest first
    expect(state.messages).toHaveLength(2);
    expect(state.status).toBe("succeeded");
  });

  it("should store all my messages when getMyMessages succeeds", () => {
    const state = messagesReducer(
      undefined,
      getMyMessages.fulfilled([first, second], "request-id", "owner@u.edu"),
    );
    expect(state.messages).toHaveLength(2);
    expect(state.status).toBe("succeeded");
  });
});
