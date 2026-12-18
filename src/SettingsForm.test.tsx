import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SettingsForm from "./SettingsForm";

const setup = (props = {}) => {
  const onSave = vi.fn();
  const user = userEvent.setup();
  render(<SettingsForm onSave={onSave} {...props} />);
  return { onSave, user };
};
const fillValid = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/display name/i), "  Ali Khan  ");
  await user.type(screen.getByLabelText(/^email$/i), "  ALI@Example.com ");
  await user.type(screen.getByLabelText(/username/i), "ali_khan");
};

describe("SettingsForm", () => {
  it("every control has an accessible label", () => {
    setup();
    for (const l of [/display name/i, /^email$/i, /username/i, /bio/i, /theme/i, /email notifications/i, /^new password/i, /confirm new password/i]) {
      expect(screen.getByLabelText(l)).toBeInTheDocument();
    }
  });

  it("shows inline errors for empty required fields and does not save", async () => {
    const { onSave, user } = setup();
    await user.click(screen.getByRole("button", { name: /save/i }));
    expect(await screen.findAllByRole("alert")).toHaveLength(3);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("links errors to inputs via aria-invalid and aria-describedby", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /save/i }));
    const input = screen.getByLabelText(/display name/i);
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    const id = input.getAttribute("aria-describedby")!;
    expect(document.getElementById(id)).toHaveTextContent(/at least 2/i);
  });

  it("moves focus to the first invalid field on submit", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(screen.getByLabelText(/display name/i)).toHaveFocus());
  });

  it("rejects whitespace-only display name", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/display name/i), "     ");
    await user.tab();
    expect(await screen.findByText(/at least 2 characters/i)).toBeInTheDocument();
  });

  it.each(["a@b", "not-an-email", "a@@b.com"])("rejects invalid email %s", async (bad) => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/^email$/i), bad);
    await user.tab();
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
  });

  it.each(["ab", "Has Space", "UPPER", "bad-dash", "a".repeat(21)])("rejects invalid username %s", async (bad) => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/username/i), bad);
    await user.tab();
    expect(await screen.findByText(/username must|use lowercase/i)).toBeInTheDocument();
  });

  it("shows a live bio counter and rejects > 160 chars", async () => {
    const { user } = setup();
    const bio = screen.getByLabelText(/bio/i);
    await user.click(bio);
    await user.paste("x".repeat(161));
    expect(screen.getByText("161/160")).toBeInTheDocument();
    await user.tab();
    expect(await screen.findByText(/at most 160/i)).toBeInTheDocument();
  });

  it("password is optional: blank password saves without a password key value", async () => {
    const { onSave, user } = setup();
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0].newPassword).toBeUndefined();
    expect(onSave.mock.calls[0][0]).not.toHaveProperty("confirmPassword");
  });

  it("rejects short password and mismatched confirmation", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/^new password/i), "short");
    await user.tab();
    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    await user.clear(screen.getByLabelText(/^new password/i));
    await user.type(screen.getByLabelText(/^new password/i), "longenough1");
    await user.type(screen.getByLabelText(/confirm new password/i), "different11");
    await user.tab();
    expect(await screen.findByText(/do not match/i)).toBeInTheDocument();
  });

  it("saves normalized values (trimmed name, lowercased/trimmed email)", async () => {
    const { onSave, user } = setup();
    await fillValid(user);
    await user.selectOptions(screen.getByLabelText(/theme/i), "dark");
    await user.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave.mock.calls[0][0]).toMatchObject({ displayName: "Ali Khan", email: "ali@example.com", username: "ali_khan", theme: "dark", notifications: true });
    expect(await screen.findByRole("status")).toHaveTextContent(/saved/i);
  });

  it("disables the button while saving (no double submit)", async () => {
    let resolve!: () => void;
    const onSave = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const user = userEvent.setup();
    render(<SettingsForm onSave={onSave} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled());
    await user.click(screen.getByRole("button", { name: /saving/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
    resolve();
  });
});
