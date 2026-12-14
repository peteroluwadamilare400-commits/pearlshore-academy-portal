const SUPABASE_URL = "https://jilojjpubowilzhpvcsu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HQlal2yCVYP8sv8Fb8mp6A_HLNf3q0N";
const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
const lessons = [
  {
    level: "SSS1",
    title: "Microscope: Parts and Use",
    aim: "To identify the main parts of a light microscope and practise safe focusing.",
    intro:
      "A microscope magnifies small objects so that cells and tissues can be observed. Begin with the lowest-power objective and use the coarse focus carefully.",
    materials: "Light microscope, prepared slide, lens tissue and notebook.",
    method:
      "<ol><li>Place the microscope on a stable bench and carry it with two hands.</li><li>Identify the eyepiece, objective lenses, stage, clips, light source, coarse and fine adjustment knobs.</li><li>Place a prepared slide on the stage and secure it.</li><li>With the lowest-power objective selected, look from the side while bringing the lens close to (not touching) the slide.</li><li>Look through the eyepiece and focus slowly. Use fine adjustment for a clearer image.</li><li>Record the appearance and magnification shown on the objective and eyepiece.</li></ol>",
    record:
      "Record the labelled parts, total magnification (eyepiece magnification × objective magnification), and a neat biological drawing of the field of view.",
    questions: [
      "Why should focusing begin with the low-power objective?",
      "Name two parts used to bring an image into focus.",
      "How is total magnification calculated?",
    ],
  },
  {
    level: "SSS1",
    title: "Temporary Mount of Onion Epidermis",
    aim: "To prepare and observe a simple temporary mount of onion epidermal cells.",
    intro:
      "Onion epidermis is made of closely packed plant cells. A thin layer can be observed under a light microscope.",
    materials:
      "Teacher-provided onion epidermis, clean slide, coverslip, dropper, water, microscope and blunt forceps. Stain supplied/handled as directed by the teacher.",
    method:
      "<ol><li>Place a drop of water on a clean slide.</li><li>With teacher guidance, place a very thin piece of onion epidermis flat in the water.</li><li>Lower a coverslip gently at an angle to reduce trapped air.</li><li>Place the slide on the microscope stage and observe under low power first.</li><li>Switch to higher power if directed, using fine focus.</li><li>Draw a few clear cells and label only structures that can be seen.</li></ol>",
    record:
      "Draw and label the cell wall and nucleus if visible. Note the regular arrangement and general shape of the cells.",
    questions: [
      "Why must the epidermis be thin?",
      "Which structure gives plant cells a firm outline?",
      "Why is the coverslip lowered gently?",
    ],
  },
  {
    level: "SSS1",
    title: "Food Tests: Starch and Reducing Sugar",
    aim: "To investigate the presence of starch and reducing sugar in selected food samples.",
    intro:
      "Food tests use indicator reactions to identify nutrients. Iodine solution is used for starch; Benedict’s solution is used for reducing sugars under teacher-controlled heating.",
    materials:
      "Teacher-approved food extracts, iodine solution, Benedict’s solution, test tubes, droppers, water bath, goggles and labels. Chemicals and heating handled under teacher supervision.",
    method:
      "<ol><li>Label separate test tubes for each food extract and each test.</li><li>For starch, add a few drops of iodine solution to a small portion of the sample.</li><li>For reducing sugar, add Benedict’s solution to a fresh portion of the sample.</li><li>The teacher places the test tube in a hot-water bath according to laboratory rules.</li><li>Record the initial and final colours. Do not taste any sample.</li></ol>",
    record:
      "Use a table with columns for food sample, test, initial colour, final colour and inference. A blue-black iodine result indicates starch; a green/yellow/orange/brick-red Benedict’s result indicates reducing sugar.",
    questions: [
      "What colour indicates starch with iodine?",
      "Which test is used for reducing sugar?",
      "Why must food samples never be tasted in the laboratory?",
    ],
  },
  {
    level: "SSS1",
    title: "Osmosis in Potato Tissue",
    aim: "To observe the effect of solutions of different concentrations on potato tissue.",
    intro:
      "Osmosis is the net movement of water through a selectively permeable membrane from a region of higher water potential to lower water potential.",
    materials:
      "Equal potato strips prepared with teacher guidance, labelled cups, water, teacher-prepared salt/sugar solutions, ruler, paper towel and balance if available.",
    method:
      "<ol><li>Prepare potato strips of similar length and thickness.</li><li>Measure and record their initial lengths or masses.</li><li>Place one strip in water and others in labelled teacher-prepared solutions.</li><li>Leave them for the same period as directed by the teacher.</li><li>Remove, gently blot and measure each strip again.</li><li>Compare changes and relate them to the surrounding solution.</li></ol>",
    record:
      "Record solution type, initial and final length/mass, change and whether the strip became firmer or softer.",
    questions: [
      "Define osmosis.",
      "What happens to potato tissue in a more concentrated solution?",
      "Why should the strips be similar in size?",
    ],
  },
  {
    level: "SSS2",
    title: "Transpiration: Evidence from a Leafy Shoot",
    aim: "To demonstrate that a leafy shoot loses water vapour.",
    intro:
      "Transpiration is the loss of water vapour from the aerial parts of a plant, mainly through stomata. A simple demonstration can show moisture released by a leafy shoot.",
    materials:
      "Leafy potted plant or freshly cut shoot, clear dry transparent bag, tie and observation sheet.",
    method:
      "<ol><li>Choose a healthy leafy shoot. Keep a similar leafless control setup if available.</li><li>Enclose the leaves loosely in a clean, dry transparent bag.</li><li>Tie the bag around the stem without damaging it.</li><li>Place the setup in a safe, bright location for the period set by the teacher.</li><li>Observe the inside of the bag and record any moisture.</li><li>Compare with the control and explain the likely source of the moisture.</li></ol>",
    record:
      "Record the setup, time, presence/absence of droplets and control observations. Explain that water vapour from leaves condensed on the bag.",
    questions: [
      "Define transpiration.",
      "Which leaf structures are chiefly involved?",
      "Why is a control useful?",
    ],
  },
  {
    level: "SSS2",
    title: "Photosynthesis: Test a Leaf for Starch",
    aim: "To test whether a leaf contains starch after exposure to light, using a teacher-demonstrated procedure.",
    intro:
      "During photosynthesis, green plants use light energy to make carbohydrates. A starch test can provide evidence that photosynthesis has occurred.",
    materials:
      "Teacher-prepared leaf, iodine solution, forceps, white tile, hot water and ethanol/water bath apparatus managed by teacher, goggles. This procedure involves hot liquids and flammable ethanol and must be demonstrated/controlled by the teacher.",
    method:
      "<ol><li>Study the teacher’s demonstration and note each stage before the test.</li><li>The teacher softens the leaf in hot water, then removes chlorophyll using the approved heated ethanol water-bath method.</li><li>The teacher rinses the leaf as directed and places it on a white tile.</li><li>The teacher adds iodine solution and demonstrates the colour change.</li><li>Record the observations and explain what the result indicates.</li></ol>",
    record:
      "Record the leaf colour before testing and the iodine result. Blue-black areas indicate starch. Do not handle heated ethanol or carry out this test without direct teacher supervision.",
    questions: [
      "What is the role of chlorophyll?",
      "What does a blue-black iodine result indicate?",
      "Why is ethanol heated using a water bath rather than a naked flame?",
    ],
  },
  {
    level: "SSS2",
    title: "Flower Structure and Pollination Features",
    aim: "To dissect or examine a flower and identify structures involved in reproduction.",
    intro:
      "A typical flower contains male and female reproductive structures. Flower features may be associated with insect or wind pollination.",
    materials:
      "Fresh teacher-approved flower specimen, hand lens, blunt forceps, mounted needle used only as directed, tray and drawing sheet.",
    method:
      "<ol><li>Observe the whole flower and note its colour, scent and shape.</li><li>Identify sepals and petals.</li><li>Carefully examine the stamens and identify anther and filament.</li><li>Examine the pistil/carpel and identify stigma, style and ovary.</li><li>If instructed, open the ovary to observe ovules.</li><li>Make a large labelled drawing.</li></ol>",
    record:
      "Record the number and appearance of each floral part. Label the reproductive structures clearly and note features that may attract pollinators.",
    questions: [
      "Name the male reproductive part of a flower.",
      "Where are ovules found?",
      "What is pollination?",
    ],
  },
  {
    level: "SSS2",
    title: "Seed Germination and Conditions",
    aim: "To investigate the conditions needed for seed germination.",
    intro:
      "A viable seed generally needs water, oxygen and a suitable temperature to germinate. A fair test changes one condition while keeping others constant.",
    materials:
      "Healthy bean or maize seeds, cotton wool, transparent containers, water, labels and observation chart.",
    method:
      "<ol><li>Set up teacher-prepared containers to compare moist and dry conditions, or another single variable selected by the teacher.</li><li>Use the same type and number of seeds in each setup.</li><li>Keep other conditions as similar as possible.</li><li>Observe daily over the agreed period without disturbing the seeds unnecessarily.</li><li>Record the first appearance of the radicle and later seedling growth.</li></ol>",
    record:
      "Create a daily table showing date, number germinated and visible changes. State which condition was changed and what was kept constant.",
    questions: [
      "State three conditions required for germination.",
      "What is the radicle?",
      "Why should only one factor be changed in a fair test?",
    ],
  },
  {
    level: "SSS3",
    title: "Enzyme Action: Effect of Temperature on Amylase",
    aim: "To investigate how temperature affects the breakdown of starch by amylase, as a teacher-led demonstration.",
    intro:
      "Enzymes are biological catalysts. Their activity is affected by temperature and pH. Very high temperatures can change an enzyme’s shape and reduce its activity.",
    materials:
      "Teacher-prepared amylase and starch solutions, iodine spotting tile, labelled tubes, water baths at teacher-selected temperatures, timer, goggles. Teacher handles solutions and temperature control.",
    method:
      "<ol><li>Observe the teacher label equal portions of starch and amylase for each temperature condition.</li><li>The teacher brings the solutions to the selected temperatures.</li><li>The teacher mixes the solutions and starts the timer.</li><li>At regular intervals, the teacher places a small sample on iodine in a spotting tile.</li><li>Record the time when the iodine no longer turns blue-black, following the teacher’s instructions.</li><li>Compare the results and identify the temperature with the fastest observed starch breakdown.</li></ol>",
    record:
      "Record temperature, time interval and iodine colour. A loss of the blue-black result suggests starch has been broken down.",
    questions: [
      "What is an enzyme?",
      "What does iodine detect?",
      "Why can very high temperature reduce enzyme activity?",
    ],
  },
  {
    level: "SSS3",
    title: "Ecological Sampling: Quadrat Study",
    aim: "To estimate the distribution or abundance of plants in a small study area using a quadrat.",
    intro:
      "A quadrat is a square frame used to sample organisms in a defined area. Repeated random samples give a more reliable estimate than one sample.",
    materials:
      "Quadrat frame, tape measure, pegs or markers, tally sheet, pencil and suitable school-ground study area.",
    method:
      "<ol><li>Choose a safe, teacher-approved study area and define its boundary.</li><li>Mark out a simple grid or use teacher-directed random placement.</li><li>Place the quadrat without choosing a spot because it contains a particular plant.</li><li>Identify and count the selected plant species inside the frame, using the same counting rule each time.</li><li>Repeat at several positions and record each sample.</li><li>Calculate the mean count per quadrat and compare locations if required.</li></ol>",
    record:
      "Record quadrat number, species and count. Calculate mean abundance as total count divided by number of quadrats. Avoid damaging plants or disturbing wildlife.",
    questions: [
      "What is a quadrat used for?",
      "Why should sample positions be selected randomly?",
      "How do you calculate the mean count?",
    ],
  },
  {
    level: "SSS3",
    title: "Variation: Comparing Observable Human Traits",
    aim: "To collect and present class data on selected non-sensitive inherited traits or continuous measurements in an ethical way.",
    intro:
      "Variation refers to differences among individuals of the same species. Biological data should be collected respectfully, without labelling people as better or worse.",
    materials:
      "Anonymous tally sheet, ruler or measuring tape only for voluntary, non-sensitive classroom measurements, graph paper.",
    method:
      "<ol><li>With teacher approval, select a harmless, non-sensitive feature for anonymous class tallying.</li><li>Explain the activity and allow everyone to opt out.</li><li>Record only anonymous totals; do not write names or identify individuals.</li><li>Organise the results in a frequency table.</li><li>Display the data using an appropriate bar chart or histogram.</li><li>Describe the pattern and state limitations of the small class sample.</li></ol>",
    record:
      "Present anonymous frequency data and a correctly labelled graph. Do not publish personal measurements or make judgements about individuals.",
    questions: [
      "What is variation?",
      "Why should data be anonymous?",
      "What is the difference between continuous and discontinuous variation?",
    ],
  },
  {
    level: "SSS3",
    title: "Population Sampling: Capture-Mark-Recapture Model",
    aim: "To understand how ecologists may estimate the size of a mobile animal population using a classroom model.",
    intro:
      "Capture-mark-recapture is a sampling model. Real wildlife work requires permits, trained supervision and methods that protect animals. This classroom activity uses counters only.",
    materials:
      "Two colours of counters or paper tokens, opaque container, tally sheet and calculator. No live animals are used.",
    method:
      "<ol><li>Place a known number of one-colour counters in the container to represent an initial sample.</li><li>Remove a fixed number, record the number, and replace them with a second colour to represent marked individuals.</li><li>Mix the counters thoroughly.</li><li>Take a second sample and count how many are marked.</li><li>Use the teacher-provided estimate: population size ≈ (first catch × second catch) ÷ marked individuals recaptured.</li><li>Discuss why mixing and equal capture chances matter.</li></ol>",
    record:
      "Record first sample, second sample, number of marked counters in second sample and estimated population. This is a simplified model, not a direct count of wildlife.",
    questions: [
      "Why are counters mixed before the second sample?",
      "What does a marked counter represent?",
      "Name one assumption of this model.",
    ],
  },
];
let db = null,
  current = null,
  activeTab = "aim";
function message(t, bad = false) {
  $("message").textContent = t;
  $("message").style.color = bad ? "#b42318" : "#08765f";
}
if (window.supabase) {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  db.auth.getSession().then(({ data }) => setSession(data.session));
  db.auth.onAuthStateChange((_e, s) => setSession(s));
} else
  message(
    "Could not load sign-in service. Check your internet connection.",
    true
  );
$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  message("Signing in…");
  const { data, error } = await db.auth.signInWithPassword({
    email: $("email").value.trim(),
    password: $("password").value,
  });
  if (error) message(error.message, true);
  else setSession(data.session);
});
$("signOut").onclick = async () => {
  await db.auth.signOut();
};
function setSession(session) {
  const ok = !!session;
  $("authBox").classList.toggle("hidden", ok);
  $("signedIn").classList.toggle("hidden", !ok);
  $("practicals").classList.toggle("hidden", !ok);
  if (ok) {
    $("userLine").textContent =
      "Signed in as " + (session.user.email || "Pearlshore Academy student");
    message("");
  }
}
function filter(level) {
  document
    .querySelectorAll("[data-filter]")
    .forEach((b) => b.classList.toggle("active", b.dataset.filter === level));
  document
    .querySelectorAll(".lesson-card")
    .forEach((c) =>
      c.classList.toggle("hidden", level !== "ALL" && c.dataset.level !== level)
    );
}
document
  .querySelectorAll("[data-filter]")
  .forEach((b) => (b.onclick = () => filter(b.dataset.filter)));
document
  .querySelectorAll(".open-lesson")
  .forEach((b) => (b.onclick = () => openLesson(Number(b.dataset.id))));
function openLesson(i) {
  current = lessons[i];
  $("lessonLevel").textContent = current.level + " • BIOLOGY PRACTICAL";
  $("lessonTitle").textContent = current.title;
  $("lessonView").classList.remove("hidden");
  showTab("aim");
  $("lessonView").scrollIntoView({ behavior: "smooth", block: "start" });
}
document
  .querySelectorAll(".tab")
  .forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
function showTab(tab) {
  activeTab = tab;
  document
    .querySelectorAll(".tab")
    .forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  let html = "";
  if (tab === "aim")
    html =
      "<h3>Aim</h3><p>" +
      current.aim +
      "</p><h3>Background</h3><p>" +
      current.intro +
      "</p>";
  if (tab === "method")
    html =
      "<h3>Apparatus and materials</h3><p>" +
      current.materials +
      "</p><h3>Method / procedure</h3>" +
      current.method;
  if (tab === "record")
    html =
      "<h3>Observation and recording</h3><p>" +
      current.record +
      "</p><table><tr><th>Observation / measurement</th><th>Record</th></tr><tr><td>What did you observe?</td><td>Write your findings</td></tr><tr><td>What does the result suggest?</td><td>Write your inference</td></tr></table><h3>Conclusion</h3><p>Relate your conclusion to the aim of the practical.</p>";
  if (tab === "quiz")
    html =
      "<h3>Review questions</h3>" +
      current.questions
        .map(
          (q, i) =>
            '<div class="quiz-q"><strong>' +
            (i + 1) +
            ". " +
            q +
            "</strong></div>"
        )
        .join("") +
      "<p>Write your answers in your practical notebook and discuss them with your teacher.</p>";
  $("lessonContent").innerHTML = html;
  }
