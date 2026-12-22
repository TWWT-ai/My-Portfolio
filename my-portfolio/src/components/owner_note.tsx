/**
 * A reminder to yourself about something only you can write. Shown while
 * running `npm run dev`, and never rendered on the deployed site.
 */
export default function OwnerNote({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV !== "development") return null;
  return <p className="owner-note">Only you can see this: {children}</p>;
}
