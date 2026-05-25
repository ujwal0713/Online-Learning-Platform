const state = { courses: [], session: JSON.parse(localStorage.getItem("lh_session") || "null"), progressMap: {}, enrolled: [] };
const views = {
  home: document.getElementById("view-home"), courses: document.getElementById("view-courses"), course: document.getElementById("view-course"), my: document.getElementById("view-my-courses"), auth: document.getElementById("view-auth"), admin: document.getElementById("view-admin")
};

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const ct = res.headers.get("content-type") || "";
  return ct.includes("application/json") ? res.json() : null;
}
const levelClass = (l) => l.toLowerCase();
const userId = () => state.session?.id;
const isEnrolled = (id) => state.enrolled.includes(id);
const completion = (id) => state.progressMap[id] || 0;

function navLink(path, label) { return `<a class="nav-link ${location.hash.startsWith(path) ? "active" : ""}" href="${path}">${label}</a>`; }
function renderNav() {
  document.getElementById("mainNav").innerHTML = `${navLink("#/home","Home")}${navLink("#/courses","Courses")}${state.session ? navLink("#/my-courses","My Courses") : ""}${state.session?.role === "admin" ? navLink("#/admin","Admin") : ""}`;
  document.getElementById("authNav").innerHTML = state.session ? `<span class="nav-link">${state.session.name}</span><button class="btn btn-soft" onclick="logout()">Sign out</button>` : `<a class="nav-link" href="#/signin">Sign in</a><a class="btn btn-dark" href="#/signup">Get started</a>`;
}

function courseCard(c) {
  const e = isEnrolled(c.id), p = completion(c.id);
  return `<article class="card"><img src="${c.image}" alt="${c.title}"><div class="pad"><div class="meta">${c.category}</div><h3>${c.title}</h3><p>${c.description}</p><div class="row"><span>${c.duration}</span><span>${c.lessons.length} lessons</span><span>${c.level}</span></div>${e ? `<div style="margin:12px 0 6px;display:flex;justify-content:space-between;"><span style="color:#8b92a0">Progress</span><span style="color:#4f55f5">${p}%</span></div><div class="progress"><span style="width:${p}%"></span></div><a class="btn btn-soft" style="display:block;text-align:center;margin-top:12px" href="#/course/${c.id}">Continue Learning</a>` : `<a class="btn btn-dark" style="display:block;text-align:center;margin-top:14px" href="#/course/${c.id}" onclick="startCourse(${c.id}); return false;">Enroll Free</a>`}</div></article>`;
}

function renderHome() {
  const categoryCount = new Set(state.courses.map((course) => course.category)).size;
  views.home.innerHTML = `<div class="hero"><span class="pill">Self-paced • Certificate included • Free to enroll</span><h1 class="h1">Learn skills that open doors.</h1><p class="lead">Expert-taught courses across development, design, data science, and cloud. Track progress, earn certificates.</p><div><a class="btn btn-dark" href="#/courses">Browse courses</a></div><div class="stats"><div class="stat"><strong>${state.courses.length}</strong><span>courses available</span></div><div class="stat"><strong>${categoryCount}</strong><span>course categories</span></div><div class="stat"><strong>${state.enrolled.length}</strong><span>your enrollments</span></div><div class="stat"><strong>Free</strong><span>access to start</span></div></div></div><div class="section-head"><h2>Featured courses</h2></div><div class="grid-3">${state.courses.slice(0,3).map(courseCard).join("")}</div>`;
}

function renderCourses() {
  const cats = ["All", ...new Set(state.courses.map((c) => c.category))], levels = ["All","Beginner","Intermediate","Advanced"];
  views.courses.innerHTML = `<h2 class="h1" style="font-size:2.8rem">All Courses</h2><p class="lead" style="font-size:1.1rem">${state.courses.length} courses</p><div class="searchbar"><input class="input" id="q" placeholder="Search courses..."><select id="cat">${cats.map((c)=>`<option>${c}</option>`).join("")}</select><select id="lvl">${levels.map((l)=>`<option>${l}</option>`).join("")}</select></div><div class="grid-4" id="grid"></div>`;
  const update = () => {
    const q = document.getElementById("q").value.toLowerCase(), cat = document.getElementById("cat").value, lvl = document.getElementById("lvl").value;
    document.getElementById("grid").innerHTML = state.courses.filter((c) => (cat === "All" || c.category === cat) && (lvl === "All" || c.level === lvl) && (`${c.title} ${c.instructor}`.toLowerCase().includes(q))).map(courseCard).join("");
  };
  ["q","cat","lvl"].forEach((i) => document.getElementById(i).addEventListener("input", update)); update();
}

async function renderCourseDetail(id) {
  const c = await api(`/api/courses/${id}`); const done = userId() ? await api(`/api/users/${userId()}/courses/${id}/lessons`) : [];
  const p = c.lessons.length ? Math.round(done.length * 100 / c.lessons.length) : 0;
  const enrolled = isEnrolled(c.id);
  views.course.innerHTML = `<div class="course-layout"><div><div class="meta">${c.category}</div><h2 class="h1" style="font-size:3rem">${c.title}</h2><p class="lead">${c.description}</p><div class="row" style="margin:10px 0 16px"><span>${c.duration}</span><span>${c.lessons.length} lessons</span><span class="level ${levelClass(c.level)}">${c.level}</span></div><article class="card pad" style="margin-bottom:12px"><strong>${c.instructor}</strong><p>Lead Instructor</p></article><div class="card pad" style="margin-bottom:12px"><video class="course-video" controls width="100%" aria-label="Course video player"></video></div><div class="section-head"><h2 style="font-size:2rem">Curriculum</h2><span style="color:#4f55f5">${p}% complete</span></div><div class="lesson-list">${c.lessons.map((l,i)=>`<div class="lesson"><label><input type="checkbox" ${done.includes(i)?"checked":""} ${!enrolled?"disabled":""} onchange="toggleLesson(${c.id},${i},this)"> ${String(i+1).padStart(2,"0")} ${l}</label></div>`).join("")}</div>${!enrolled ? `<p style="color:#7a7f8a;margin-top:12px">Enroll in this course to mark lessons as complete.</p>` : ""}</div><aside class="card"><img src="${c.image}" alt="${c.title}"><div class="pad">${enrolled?`<button class="btn btn-dark" style="width:100%">Continue Learning</button>`:`<button class="btn btn-dark" style="width:100%" onclick="enroll(${c.id})">Enroll Free</button>`}<p style="text-align:center;color:#9197a5">${done.length} of ${c.lessons.length} lessons done</p></div></aside></div>`;
}

function renderAuth(mode) {
  const isSignin = mode === "signin";
  const userIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>`;
  const mailIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="14" x="3" y="5" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`;
  const lockIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  const eyeIcon = `<svg class="eye-open" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg><svg class="eye-closed hidden" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 3 18 18"/><path d="M10.6 10.6A2 2 0 0 0 12 14a2 2 0 0 0 1.4-.6"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3.1 4.2"/><path d="M6.6 6.6C3.6 8.7 2 12 2 12s3.5 7 10 7c1.5 0 2.8-.4 4-.9"/></svg>`;

  views.auth.innerHTML = `<div class="auth-wrap"><div class="auth-card">
    <div class="auth-logo">${mailIcon}</div>
    <h2>${isSignin ? "Welcome back" : "Create your account"}</h2>
    <p style="text-align:center;color:#8790a0">${isSignin ? "Sign in to continue learning" : "Join 94,000+ learners"}</p>
    ${isSignin ? `<div class="auth-note">Admin login: admin@learnhub.com / admin123</div>` : ""}
    ${!isSignin ? `<div class="auth-field"><span class="field-icon">${userIcon}</span><input class="input" id="name" placeholder="Full name" autocomplete="name"></div>` : ""}
    <div class="auth-field"><span class="field-icon">${mailIcon}</span><input class="input" id="email" placeholder="Email" autocomplete="email"></div>
    <div class="auth-field"><span class="field-icon">${lockIcon}</span><input class="input" id="password" type="password" placeholder="Password (6+ chars)" autocomplete="${isSignin ? "current-password" : "new-password"}"><button class="password-toggle" type="button" onclick="togglePasswordView()" aria-label="Show password">${eyeIcon}</button></div>
    <button class="btn btn-dark" style="width:100%;margin-top:16px" onclick="auth('${mode}')">${isSignin ? "Sign In" : "Create Account"}</button>
    <p class="auth-switch">${isSignin ? "No account?" : "Already a member?"} <a href="#/${isSignin ? "signup" : "signin"}">${isSignin ? "Sign up free" : "Sign in"}</a></p>
  </div></div>`;
}

function renderMyCourses() {
  if (!state.session) return location.hash = "#/signin";
  const mine = state.courses.filter((c) => state.enrolled.includes(c.id));
  const comp = mine.filter((c) => completion(c.id) === 100).length;
  const inProg = mine.filter((c) => completion(c.id) > 0 && completion(c.id) < 100).length;
  views.my.innerHTML = `<h2 class="h1" style="font-size:3rem">Welcome back, ${state.session.name.split(" ")[0]}.</h2><div class="dashboard-cards"><article class="kpi"><strong>${mine.length}</strong><span>Enrolled</span></article><article class="kpi"><strong>${comp}</strong><span>Completed</span></article><article class="kpi"><strong>${inProg}</strong><span>In Progress</span></article><article class="kpi"><strong>${Object.values(state.progressMap).reduce((a,b)=>a+b,0)}%</strong><span>Total Progress</span></article></div><div class="grid-3">${mine.length?mine.map(courseCard).join(""):`<article class="card pad"><h3 style="font-size:1.6rem">No courses yet</h3><a class="btn btn-dark" href="#/courses">Explore Courses</a></article>`}</div>`;
}

function renderAdmin() {
  if (state.session?.role !== "admin") return location.hash = "#/signin";
  views.admin.innerHTML = `<div class="section-head"><div><h2 class="h1" style="font-size:3rem">Course Management</h2><p class="lead" style="font-size:1.1rem">${state.courses.length} courses in the catalogue</p></div><button class="btn btn-dark" onclick="openModal()">+ Add Course</button></div><div class="table-wrap"><table><thead><tr><th>Course</th><th>Category</th><th>Level</th><th>Duration</th><th>Actions</th></tr></thead><tbody>${state.courses.map((c)=>`<tr><td><strong>${c.title}</strong><div style="color:#8f95a3">${c.instructor}</div></td><td>${c.category}</td><td><span class="level ${levelClass(c.level)}">${c.level}</span></td><td>${c.duration}</td><td><button class="btn btn-line" onclick="openModal(${c.id})">Edit</button> <button class="btn btn-line" onclick="removeCourse(${c.id})">Delete</button></td></tr>`).join("")}</tbody></table></div>`;
}

function openModal(id) {
  const c = state.courses.find((x)=>x.id===id);
  const modal = document.createElement("div"); modal.className = "modal-backdrop";
  modal.innerHTML = `<div class="modal"><h2 style="margin:0 0 10px">${id?"Edit":"Add New"} Course</h2><input id="mTitle" class="input" placeholder="Title" value="${c?.title||""}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><input id="mCategory" class="input" placeholder="Category" value="${c?.category||"Development"}"><input id="mLevel" class="input" placeholder="Level" value="${c?.level||"Beginner"}"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><input id="mInstructor" class="input" placeholder="Instructor" value="${c?.instructor||""}"><input id="mDuration" class="input" placeholder="Duration" value="${c?.duration||"20 hours"}"></div><input id="mImage" class="input" placeholder="Image URL" value="${c?.image||"https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200"}" style="margin-top:10px"><input id="mVideo" class="input" placeholder="Video URL (optional)" value="${c?.videoUrl||""}" style="margin-top:10px"><textarea id="mDesc" placeholder="Description" style="margin-top:10px">${c?.description||""}</textarea><textarea id="mLessons" placeholder="Lessons (one per line)" style="margin-top:10px">${c?.lessons?.join("\n")||"Lesson 1\nLesson 2"}</textarea><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:10px"><button class="btn btn-soft" onclick="this.closest('.modal-backdrop').remove()">Cancel</button><button class="btn btn-dark" onclick="saveCourse(${id||0}, this.closest('.modal-backdrop'))">Save</button></div></div>`;
  document.body.appendChild(modal);
}

async function saveCourse(id, el) {
  const payload = { title: v("mTitle"), category: v("mCategory"), level: v("mLevel"), duration: v("mDuration"), students: "0", rating: 4.5, instructor: v("mInstructor") || "Staff Instructor", image: v("mImage"), videoUrl: v("mVideo"), description: v("mDesc"), lessons: v("mLessons").split("\n").map((x)=>x.trim()).filter(Boolean) };
  if (id) await api(`/api/admin/courses/${id}`, { method: "PUT", body: JSON.stringify(payload) }); else await api("/api/admin/courses", { method: "POST", body: JSON.stringify(payload) });
  el.remove(); await bootstrapData(); route();
}
const v = (id) => document.getElementById(id).value.trim();
async function removeCourse(id){ if(confirm("Delete this course?")){ await api(`/api/admin/courses/${id}`,{method:"DELETE"}); await bootstrapData(); route(); } }
async function auth(mode) {
  const email = v("email").toLowerCase(), password = v("password");
  if (!email || password.length < 6) return alert("Enter valid credentials.");
  try {
    state.session = mode === "signin" ? await api("/api/auth/signin", { method: "POST", body: JSON.stringify({ email, password }) }) : await api("/api/auth/signup", { method: "POST", body: JSON.stringify({ name: v("name"), email, password }) });
    localStorage.setItem("lh_session", JSON.stringify(state.session)); await bootstrapUserData(); location.hash = "#/my-courses";
  } catch { alert(mode === "signin" ? "Invalid credentials" : "Signup failed"); }
}

function togglePasswordView() {
  const password = document.getElementById("password");
  const button = document.querySelector(".password-toggle");
  if (!password || !button) return;
  const show = password.type === "password";
  password.type = show ? "text" : "password";
  button.setAttribute("aria-label", show ? "Hide password" : "Show password");
  button.querySelector(".eye-open")?.classList.toggle("hidden", show);
  button.querySelector(".eye-closed")?.classList.toggle("hidden", !show);
}

async function startCourse(courseId) {
  if (!userId()) {
    location.hash = "#/signin";
    return;
  }
  await enroll(courseId, false);
  location.hash = `#/course/${courseId}`;
}

async function enroll(courseId, refresh = true) {
  if (!userId()) {
    location.hash = "#/signin";
    return;
  }
  await api("/api/enroll", { method: "POST", body: JSON.stringify({ userId: userId(), courseId }) });
  await bootstrapUserData();
  if (refresh) route();
}

async function toggleLesson(courseId, lessonIndex, checkbox) {
  if (!userId()) {
    location.hash = "#/signin";
    return;
  }
  if (!isEnrolled(courseId)) {
    await enroll(courseId, false);
  }
  if (checkbox) checkbox.disabled = true;
  try {
    await api("/api/progress/toggle", { method: "POST", body: JSON.stringify({ userId: userId(), courseId, lessonIndex }) });
    await bootstrapUserData();
    await route();
  } catch (error) {
    if (checkbox) {
      checkbox.checked = !checkbox.checked;
      checkbox.disabled = false;
    }
    alert("Could not update lesson progress. Please try again.");
  }
}
function logout(){ state.session = null; localStorage.removeItem("lh_session"); location.hash = "#/home"; }

async function bootstrapData() { state.courses = await api("/api/courses"); await bootstrapUserData(); }
async function bootstrapUserData() {
  if (!userId()) { state.enrolled = []; state.progressMap = {}; return; }
  state.enrolled = await api(`/api/users/${userId()}/enrollments`);
  state.progressMap = await api(`/api/users/${userId()}/progress`);
}

async function route() {
  renderNav(); Object.values(views).forEach((v) => v.classList.add("hidden"));
  const hash = location.hash || "#/home";
  if (hash.startsWith("#/courses")) { views.courses.classList.remove("hidden"); renderCourses(); }
  else if (hash.startsWith("#/course/")) { views.course.classList.remove("hidden"); await renderCourseDetail(hash.split("/")[2]); }
  else if (hash.startsWith("#/my-courses")) { views.my.classList.remove("hidden"); renderMyCourses(); }
  else if (hash.startsWith("#/signin")) { views.auth.classList.remove("hidden"); renderAuth("signin"); }
  else if (hash.startsWith("#/signup")) { views.auth.classList.remove("hidden"); renderAuth("signup"); }
  else if (hash.startsWith("#/admin")) { views.admin.classList.remove("hidden"); renderAdmin(); }
  else { views.home.classList.remove("hidden"); renderHome(); }
  document.getElementById("footerStats").textContent = `${state.courses.length} courses • JDBC/MySQL backed`;
}

window.logout = logout; window.auth = auth; window.togglePasswordView = togglePasswordView; window.startCourse = startCourse; window.enroll = enroll; window.toggleLesson = toggleLesson; window.openModal = openModal; window.saveCourse = saveCourse; window.removeCourse = removeCourse;
window.addEventListener("hashchange", route);
(async () => { if (!location.hash) location.hash = "#/home"; await bootstrapData(); await route(); })();
