"use client";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import React from "react";
import { Label } from "@/components/ui/label";
import { Input, Textarea } from "@/components/ui/form-fields";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";

const ContactForm = ({ idPrefix = "" }: { idPrefix?: string }) => {
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState("");

  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || sent) return;
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || data?.success !== true) {
        throw new Error(data?.error ?? "Failed to send message. Please try again.");
      }

      form.reset();
      setSent(true);
      window.dispatchEvent(new Event("portfolio:contact-sent"));
      toast({
        title: "Message sent!",
        description: "I'll get back to you within 24–48 hours.",
        className: "top-0 mx-auto fixed",
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      // The page toaster is behind the desktop modal.
      if (idPrefix) return setError(message);
      toast({
        title: "Error",
        description: message,
        className: "top-0 w-full mx-auto",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      method="post"
      action="/api/contact"
      className="w-full mx-auto sm:mt-4"
      onSubmit={handleSubmit}
      onChange={() => setSent(false)}
      aria-busy={loading}
    >
      {/* Honeypot — hidden from real users, bots fill it */}
      <input
        type="text"
        name="_hp"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        style={{ display: "none" }}
      />

      <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2 mb-4">
        <LabelInputContainer>
          <Label htmlFor={idPrefix + "fullname"}>Full name</Label>
          <Input
            id={idPrefix + "fullname"}
            name="fullName"
            autoComplete="name"
            placeholder="Your Name"
            type="text"
            required
            disabled={loading}
          />
        </LabelInputContainer>
        <LabelInputContainer className="mb-4">
          <Label htmlFor={idPrefix + "email"}>Email Address</Label>
          <Input
            id={idPrefix + "email"}
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            type="email"
            required
            disabled={loading}
          />
        </LabelInputContainer>
      </div>

      <div className="grid w-full gap-1.5 mb-4">
        <Label htmlFor={idPrefix + "content"}>Your Message</Label>
        <Textarea
          placeholder="Tell me about your project or idea…"
          id={idPrefix + "content"}
          name="message"
          required
          minLength={10}
          maxLength={3000}
          disabled={loading}
        />
        <p className="text-sm text-muted-foreground">
          I use Resend to receive your message and send you a confirmation email.
        </p>
      </div>

      {error && <p role="alert" className="mb-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
      <Button
        disabled={loading || sent}
        className="bg-gradient-to-br relative group/btn from-black dark:from-zinc-900 dark:to-zinc-900 to-neutral-600 block dark:bg-zinc-800 w-full text-white rounded-md h-10 font-medium shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:shadow-[0px_1px_0px_0px_var(--zinc-800)_inset,0px_-1px_0px_0px_var(--zinc-800)_inset]"
        type="submit"
        aria-live="polite"
      >
        {loading ? (
          <div className="flex items-center justify-center">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <p>Sending…</p>
          </div>
        ) : sent ? (
          <div className="flex items-center justify-center">
            <Check className="mr-2 h-4 w-4" />
            <p>Sent!</p>
          </div>
        ) : (
          <div className="flex items-center justify-center">
            Send Message <ChevronRight className="w-4 h-4 ml-4" />
          </div>
        )}
        <BottomGradient />
      </Button>
    </form>
  );
};

export default ContactForm;

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("flex flex-col space-y-2 w-full", className)}>
      {children}
    </div>
  );
};

const BottomGradient = () => {
  return (
    <>
      <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-brand to-transparent" />
      <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent orange-400 to-transparent" />
    </>
  );
};
