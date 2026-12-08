
import { createClient } from "@supabase/supabase-js";
import {
  randomBytes,
  createHash,
  timingSafeEqual
} from "node:crypto";

const hash = (s) =>
  createHash("sha256").update(s).digest("hex");

const safeEqual = (a, b) => {
  const x = Buffer.from(a || "");
  const y = Buffer.from(b || "");

  return x.length === y.length &&
    timingSafeEqual(x, y);
};

function randomInt(max) {
  const range = 0x100000000;
  const limit = range - (range % max);

  let n;
  do {
    n = randomBytes(4).readUInt32BE(0);
  } while (n >= limit);

  return n % max;
}

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  const expected = process.env.ORGANISER_SECRET || "";

  if (
    !expected ||
    !safeEqual(req.headers.get("x-organiser-secret"), expected)
  ) {
    return Response.json(
      { error: "Incorrect organiser secret." },
      { status: 401 }
    );
  }

  let body;

  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }

  const groupName = String(
    body.groupName || body.group_name || "Friends Group"
  ).trim();

  const names = Array.isArray(body.names)
    ? body.names.map(x => String(x).trim()).filter(Boolean)
    : [];

  if (!groupName || groupName.length > 60) {
    return Response.json(
      { error: "Group name must be 1–60 characters." },
      { status: 400 }
    );
  }

  if (names.length < 2 || names.length > 100) {
    return Response.json(
      { error: "Add between 2 and 100 participants." },
      { status: 400 }
    );
  }

  if (
    names.some(n => n.length > 50) ||
    new Set(names.map(n => n.toLowerCase())).size !== names.length
  ) {
    return Response.json(
      { error: "Names must be unique and no longer than 50 characters." },
      { status: 400 }
    );
  }

  // Sattolo shuffle: nobody draws themselves.
  const shuffled = [...names];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomInt(i);
    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i]
    ];
  }

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const batchId = randomBytes(16).toString("hex");

  const rows = names.map((name, i) => {
    const token = randomBytes(32).toString("base64url");

    return {
      batch_id: batchId,
      group_name: groupName,
      participant_name: name,
      friend_name: shuffled[i],
      token_hash: hash(token),
      token
    };
  });

  const { error } = await supabase
    .from("christmas_assignments")
    .insert(
      rows.map(({ token, ...row }) => row)
    );

  if (error) {
    return Response.json(
      { error: "Could not save the draw. Check your database setup." },
      { status: 500 }
    );
  }

  const origin = req.headers.get("origin") || process.env.URL;

  if (!origin) {
    return Response.json(
      { error: "Website URL is not configured." },
      { status: 500 }
    );
  }

  return Response.json({
    groupName,
    batchId,
    links: rows.map(r => ({
      name: r.participant_name,
      url: `${origin}/?reveal=${r.token}`
    }))
  });
};

