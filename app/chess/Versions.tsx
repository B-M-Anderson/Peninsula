"use client";

import { Tally } from "./Record";
import { useChessStatus } from "./status";
import { versionName } from "./version";

/** Every version's own record; shown once there's more than the current one. */
export default function Versions() {
  const versions = useChessStatus()?.versions;
  if (!versions || versions.length < 2) return null;
  return (
    <section className="ch-versions" aria-labelledby="ch-versions-title">
      <h2 id="ch-versions-title" className="md-label">Every version&rsquo;s record</h2>
      <ul>
        {versions.map((v) => (
          <li key={v.version}>
            <span>
              {versionName(v.version)}
              {v.current ? <small> current</small> : null}
            </span>
            <Tally record={v.record} label={`${versionName(v.version)}'s record`} />
          </li>
        ))}
      </ul>
    </section>
  );
}
