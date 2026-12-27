import type { Complaint } from "@/db/schema";

export function ComplaintCard({ complaint }: { complaint: Complaint }) {
  return (
    <li className="border-2 border-ink bg-straw-pale p-5 leading-snug">
      <q>{complaint.quote}</q>
      <p className="mt-3 font-mono text-[13px] text-graphite">
        About {complaint.rival},{" "}
        <a
          href={complaint.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="underline underline-offset-2"
        >
          {complaint.source}
        </a>
      </p>
    </li>
  );
}
