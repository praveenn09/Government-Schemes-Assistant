const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function askQuestion(question) {
   
    const res = await fetch(`${API}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const data=await res.json();
  //  console.log("API response:", data);
  return data; // { answer, sources, scheme }
}

export async function checkHealth() {
  const res = await fetch(`${API}/health`);
  if (!res.ok) throw new Error("Backend not healthy");
  return res.json();
}
