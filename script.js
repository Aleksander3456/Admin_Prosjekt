const ADMIN_EMAIL = "hagenaleks@gmail.com";

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  "https://upmylofzjlnjmtibvsku.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVwbXlsb2Z6amxuam10aWJ2c2t1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyOTcwMjgsImV4cCI6MjA4Mzg3MzAyOH0.gkscGDADCXyECzp91mpFfkSFDib0T6mxZJvfKcXQjVA"
);

const publicContent = document.getElementById("publicContent");
const userContent = document.getElementById("userContent");
const adminContent = document.getElementById("adminContent");

const loginForm = document.getElementById("loginForm");
const loginMsg = document.getElementById("loginMsg");
const loginEmail = document.getElementById("loginEmail");
const loginPass = document.getElementById("loginPass");

const signupForm = document.getElementById("signupForm");
const signupMsg = document.getElementById("signupMsg");
const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPass = document.getElementById("signupPass");

const logoutBtn = document.getElementById("logoutBtn");
const logoutBtnAdmin = document.getElementById("logoutBtnAdmin");

const whoami = document.getElementById("whoami");
const roleBadge = document.getElementById("roleBadge");

async function refreshAuthUI(session) {
  const user = session?.user;

  if (!user) {
    publicContent.hidden = false;
    userContent.hidden = true;
    adminContent.hidden = true;
    return;
  }

  if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    publicContent.hidden = true;
    userContent.hidden = true;
    adminContent.hidden = false;
    return;
  }

  let role = "user";
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (data?.role) role = data.role;

  publicContent.hidden = true;
  userContent.hidden = false;
  adminContent.hidden = role !== "admin";

  whoami.textContent = `Innlogget som ${user.email}`;
  roleBadge.textContent = `Rolle: ${role}`;
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginMsg.textContent = "Logger inn...";

  const email = loginEmail.value.trim();
  const password = loginPass.value;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  loginMsg.textContent = error ? `Feil: ${error.message}` : "Innlogget!";
});

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  signupMsg.textContent = "Oppretter konto...";

  const name = signupName.value.trim();
  const email = signupEmail.value.trim().toLowerCase();
  const password = signupPass.value;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: name } },
  });

  if (error) {
    signupMsg.textContent = `Feil: ${error.message}`;
  } else {
    signupMsg.textContent = "Konto opprettet! Sjekk e-posten for verifisering.";
    signupForm.reset();
  }
});

async function logout() {
  await supabase.auth.signOut();
  refreshAuthUI(null);
}

logoutBtn.onclick = logout;
logoutBtnAdmin.onclick = logout;

supabase.auth.onAuthStateChange((_event, session) => {
  refreshAuthUI(session);
});

(async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  refreshAuthUI(session);
})();
