<!DOCTYPE html><html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mini Social Media App</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      background: #f4f4f4;
    }
    header {
      background: #333;
      color: #fff;
      padding: 10px;
      text-align: center;
    }
    .container {
      max-width: 800px;
      margin: 20px auto;
      background: #fff;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    .profile, .post, .comment {
      border-bottom: 1px solid #ddd;
      padding: 10px 0;
    }
    .post:last-child, .comment:last-child {
      border-bottom: none;
    }
    button {
      background: #007bff;
      color: #fff;
      border: none;
      padding: 5px 10px;
      margin: 5px 0;
      border-radius: 4px;
      cursor: pointer;
    }
    button:hover {
      background: #0056b3;
    }
    input, textarea {
      width: 100%;
      padding: 8px;
      margin: 5px 0;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
    .likes, .follows {
      font-size: 0.9em;
      color: #555;
    }
  </style>
</head>
<body>
  <header>
    <h1>Mini Social Media App</h1>
  </header>
  <div class="container">
    <!-- Profile Section -->
    <div class="profile">
      <h2 id="username">Guest</h2>
      <button onclick="followUser()">Follow</button>
      <p class="follows">Followers: <span id="followers">0</span></p>
      <input type="text" id="newUsername" placeholder="Enter your name">
      <button onclick="updateProfile()">Update Profile</button>
    </div><!-- Create Post -->
<div class="create-post">
  <h3>Create Post</h3>
  <textarea id="postContent" placeholder="What's on your mind?"></textarea>
  <button onclick="addPost()">Post</button>
</div>

<!-- Posts Section -->
<div id="posts"></div>

  </div>  <script>
    let followers = 0;
    let posts = [];

    function updateProfile() {
      const newName = document.getElementById("newUsername").value;
      if (newName.trim() !== "") {
        document.getElementById("username").innerText = newName;
        document.getElementById("newUsername").value = "";
      }
    }

    function followUser() {
      followers++;
      document.getElementById("followers").innerText = followers;
    }

    function addPost() {
      const content = document.getElementById("postContent").value;
      if (content.trim() !== "") {
        const post = {
          id: Date.now(),
          user: document.getElementById("username").innerText,
          content: content,
          likes: 0,
          comments: []
        };
        posts.unshift(post);
        document.getElementById("postContent").value = "";
        renderPosts();
      }
    }

    function likePost(id) {
      const post = posts.find(p => p.id === id);
      post.likes++;
      renderPosts();
    }

    function addComment(id) {
      const input = document.getElementById("comment-"+id);
      const text = input.value;
      if (text.trim() !== "") {
        const post = posts.find(p => p.id === id);
        post.comments.push(text);
        input.value = "";
        renderPosts();
      }
    }

    function renderPosts() {
      const postsDiv = document.getElementById("posts");
      postsDiv.innerHTML = "";
      posts.forEach(post => {
        const div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `
          <h4>${post.user}</h4>
          <p>${post.content}</p>
          <button onclick="likePost(${post.id})">Like</button>
          <span class="likes">Likes: ${post.likes}</span>
          <div class="comments">
            <h5>Comments</h5>
            ${post.comments.map(c => <div class='comment'>${c}</div>).join("")}
            <input type="text" id="comment-${post.id}" placeholder="Add a comment">
            <button onclick="addComment(${post.id})">Comment</button>
          </div>
        `;
        postsDiv.appendChild(div);
      });
    }
  </script></body>
</html>