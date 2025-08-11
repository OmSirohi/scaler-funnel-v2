// public/js/quiz.js

async function postJSON(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text().catch(() => res.statusText));
  return res.json();
}

// Client-side fallback scoring (used if API fails)
function scoreLeadClient(form) {
  let score = 0;
  score += form.urgency === "Immediately" ? 3 : form.urgency === "1–3 months" ? 2 : 1;
  score += form.years === "3+" ? 3 : form.years === "1–2" ? 2 : 1;
  score += form.slot === "Flexible" ? 3 : 2;
  score += 1;
  const total = score;
  const grade = total >= 9 ? "A" : total >= 7 ? "B" : total >= 5 ? "C" : "D";
  return { total, grade };
}

// Simple recommendation map (make sure there are NO "..." here)
const RECS = {
  "Data/AI": {
    title: "Roadmap to Data Engineering",
    body: "Master pipelines to warehousing. Great for Data/AI roles.",
    chips: ["SQL", "ETL", "Airflow", "Cloud"],
    url: "https://www.scaler.com/event/roadmap-to-data-engineering-6a/",
  },
  "Backend": {
    title: "Systems Design for Backend",
    body: "APIs, DBs, caching, scaling patterns.",
    chips: ["APIs", "DBs", "Caching", "Design"],
    url: "https://www.scaler.com/",
  },
  "Frontend": {
    title: "Modern Frontend Foundations",
    body: "React, performance and UX.",
    chips: ["React", "Perf", "UX"],
    url: "https://www.scaler.com/",
  },
};

document.getElementById("quiz").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());

  let saved;
  try {
    // Try server scoring + save
    saved = await postJSON("/api/leads", data);
  } catch (err) {
    console.warn("API failed, using client fallback scoring:", err);
    const fallback = scoreLeadClient(data);
    saved = { ...data, ...fallback, created: new Date().toISOString() };
  }

  // Update UI
  document.getElementById("leadScore").textContent = saved.grade;

  const rec = RECS[data.track];
  document.getElementById("recTitle").textContent = rec.title;
  document.getElementById("recBody").textContent = rec.body;

  const chips = document.getElementById("recChips");
  chips.innerHTML = "";
  rec.chips.forEach((c) => {
    const s = document.createElement("span");
    s.className = "badge";
    s.textContent = c;
    chips.appendChild(s);
    });

  const joinBtn = document.getElementById("joinBtn");
  joinBtn.href = rec.url;

  const emailBtn = document.getElementById("emailBtn");
  emailBtn.onclick = async (ev) => {
    ev.preventDefault();
    try {
      const draft = await postJSON("/api/email/draft", {
        email: data.email,
        track: data.track,
        grade: saved.grade,
        classUrl: rec.url,
      });
      const params = new URLSearchParams({
        to: data.email,
        subj: draft.subject,
        body: draft.body,
      });
      location.href = "email.html?" + params.toString();
    } catch (e2) {
      alert("Could not reach /api/email/draft. Copy link manually:\n" + rec.url);
    }
  };

  document.getElementById("result").style.display = "block";
});

