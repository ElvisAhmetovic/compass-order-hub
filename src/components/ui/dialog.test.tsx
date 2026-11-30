import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

function Harness() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <span>{open ? "is-open" : "is-closed"}</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Edit</DialogTitle>
          <input aria-label="Name" />
        </DialogContent>
      </Dialog>
    </>
  );
}

describe("DialogContent closing", () => {
  it("Esc closes a dialog where nothing was typed", () => {
    render(<Harness />);
    fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Escape" });
    expect(screen.getByText("is-closed")).toBeInTheDocument();
  });

  it("asks before discarding typed changes, and Keep editing keeps it open", () => {
    render(<Harness />);
    fireEvent.input(screen.getByLabelText("Name"), { target: { value: "x" } });
    fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Escape" });
    expect(screen.getByText("Discard changes?")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Keep editing"));
    expect(screen.getByText("is-open")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText("Name"), { key: "Escape" });
    fireEvent.click(screen.getByText("Discard"));
    expect(screen.getByText("is-closed")).toBeInTheDocument();
  });
});
