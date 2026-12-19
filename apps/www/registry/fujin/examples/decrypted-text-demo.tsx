import { DecryptedText } from "@/registry/fujin/animated/decrypted-text/decrypted-text"

export default function DecryptedTextDemo() {
  return (
    <div className="grid gap-3 py-10 font-mono text-sm">
      <p>
        <span className="text-muted-foreground">site </span>
        <DecryptedText text="A-12 · Wetland, north basin" trigger="mount" />
      </p>
      <p>
        <span className="text-muted-foreground">at </span>
        <DecryptedText text="46.5213° N 8.1207° E" trigger="mount" delay={600} />
      </p>
      <p>
        <span className="text-muted-foreground">hover </span>
        <DecryptedText text="Point at me to decrypt again" trigger="hover" className="underline decoration-dotted" />
      </p>
    </div>
  )
}
