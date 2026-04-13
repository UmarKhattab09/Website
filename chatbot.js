// Toggle Chatbot Popup
document.getElementById("hero-chatbot").onclick =
document.getElementById("chatbot-button").onclick = () => {
  const popup = document.getElementById("chatbot-popup");
  popup.style.display = popup.style.display === "flex" ? "none" : "flex";
};

// Send Message
document.getElementById("chatbot-send").onclick = async () => {
  const input = document.getElementById("chatbot-input");
  const userMessage = input.value.trim();
  if (!userMessage) return;

  const messagesDiv = document.getElementById("chatbot-messages");
  messagesDiv.innerHTML += `<p><b>You:</b> ${userMessage}</p>`;
  input.value = "";
  messagesDiv.scrollTop = messagesDiv.scrollHeight;

  // Typing indicator
  const typingIndicator = document.createElement("p");
  typingIndicator.id = "typing";
  typingIndicator.innerHTML = "<b>Bot:</b> typing...";
  messagesDiv.appendChild(typingIndicator);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;

  try {
    const res = await fetch("/api/chat", {
    // const res = await fetch("http://localhost:3000/api/chat", {

      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage })
    });

    const raw = await res.text();
    let data;

    // Ensure JSON
    try {
      data = JSON.parse(raw);
    } catch (err) {
      console.error("Non-JSON:", raw);
      throw new Error("Non-JSON response from server");
    }

    if (!res.ok) {
      throw new Error(data.error || "Server error");
    }

    typingIndicator.remove();
    messagesDiv.innerHTML += `<p><b>Bot:</b> ${data.reply}</p>`;
    messagesDiv.scrollTop = messagesDiv.scrollHeight;

  } catch (err) {
    typingIndicator.remove();
    messagesDiv.innerHTML += `<p><b>Bot:</b> Something went wrong. Try again.</p>`;
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    console.error("Chatbot error:", err.message);
  }
};

// Send on Enter key
document.getElementById("chatbot-input").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    document.getElementById("chatbot-send").click();
  }
});

// GitHub repo loader
const githubUsername = "UmarKhattab09";
const projectGrid = document.getElementById("project-grid");
const projectsNote = document.getElementById("projects-note");

async function loadGithubProjects() {
  if (!projectGrid || !projectsNote) return;

  try {
    const response = await fetch(
      `https://api.github.com/users/${githubUsername}/repos?per_page=100&sort=updated`
    );

    if (!response.ok) {
      throw new Error(`GitHub API error ${response.status}`);
    }

    const repos = await response.json();
    const filtered = repos
      .filter((repo) => !repo.archived)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 16);

    if (!filtered.length) {
      projectsNote.textContent = "No public repositories found for this GitHub account.";
      return;
    }

    projectGrid.innerHTML = "";
    filtered.forEach((repo) => {
      const card = document.createElement("div");
      card.className = "project-card";

      const repoImage = document.createElement("img");
      repoImage.src = repo.owner.avatar_url;
      repoImage.alt = `${repo.name} repository`;
      card.appendChild(repoImage);

      const content = document.createElement("div");
      content.className = "project-card-content";

      const title = document.createElement("h3");
      title.textContent = repo.name;
      content.appendChild(title);

      const description = document.createElement("p");
      description.textContent = repo.description || "No description provided.";
      content.appendChild(description);

      const meta = document.createElement("div");
      meta.className = "project-meta";

      const languageTag = document.createElement("span");
      languageTag.className = "repo-tag";
      languageTag.textContent = repo.language || "Various";
      meta.appendChild(languageTag);

      const starsTag = document.createElement("span");
      starsTag.className = "repo-tag";
      starsTag.textContent = `★ ${repo.stargazers_count}`;
      meta.appendChild(starsTag);

      const updatedTag = document.createElement("span");
      updatedTag.className = "repo-tag";
      updatedTag.textContent = `Updated ${new Date(repo.updated_at).toLocaleDateString()}`;
      meta.appendChild(updatedTag);

      content.appendChild(meta);

      const links = document.createElement("div");
      links.className = "project-links";

      const repoLink = document.createElement("a");
      repoLink.className = "project-link";
      repoLink.href = repo.html_url;
      repoLink.target = "_blank";
      repoLink.rel = "noreferrer noopener";
      repoLink.textContent = "View Repo";
      links.appendChild(repoLink);

      if (repo.homepage) {
        const liveLink = document.createElement("a");
        liveLink.className = "project-link";
        liveLink.href = repo.homepage;
        liveLink.target = "_blank";
        liveLink.rel = "noreferrer noopener";
        liveLink.textContent = "Live Demo";
        links.appendChild(liveLink);
      }

      content.appendChild(links);
      card.appendChild(content);
      projectGrid.appendChild(card);
    });

    projectsNote.textContent = `Showing ${filtered.length} most recently updated GitHub repositories.`;
  } catch (err) {
    console.error("GitHub load error:", err);
    projectsNote.textContent =
      "Unable to load GitHub repositories right now. Please try again later.";
  }
}

loadGithubProjects();
