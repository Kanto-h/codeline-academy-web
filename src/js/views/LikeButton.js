import { i18n } from "../i18n.js";

const STORAGE_KEY = "likedCourses";

function readLiked() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);
  } catch {
    return new Set();
  }
}

function saveLiked(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    return;
  }
}

export class LikeButton {
  constructor(root, service) {
    this.root = root;
    this.service = service;
    this.button = root.querySelector("[data-like]");
    this.label = root.querySelector("[data-like-label]");
    this.count = root.querySelector("[data-like-count]");
    this.error = root.querySelector("[data-like-error]");
    this.course = null;
    this.pending = false;
    this.button.addEventListener("click", () => this.toggle());
    i18n.onChange(() => this.render());
  }

  setCourse(course) {
    this.course = { id: course.id, likes: course.likes || 0 };
    this.liked = readLiked().has(course.id);
    this.hideError();
    this.render();
  }

  render() {
    if (!this.course) {
      return;
    }
    this.button.setAttribute("aria-pressed", String(this.liked));
    this.button.classList.toggle("like--active", this.liked);
    this.label.textContent = i18n.t(this.liked ? "like.liked" : "like.like");
    this.count.textContent = this.course.likes;
  }

  apply(liked, likes) {
    this.liked = liked;
    this.course.likes = likes;
    const set = readLiked();
    if (liked) {
      set.add(this.course.id);
    } else {
      set.delete(this.course.id);
    }
    saveLiked(set);
    this.render();
  }

  hideError() {
    this.error.hidden = true;
    this.error.textContent = "";
  }

  async toggle() {
    if (!this.course || this.pending) {
      return;
    }
    const before = { liked: this.liked, likes: this.course.likes };
    const liked = !before.liked;
    const likes = before.likes + (liked ? 1 : -1);

    this.hideError();
    this.apply(liked, likes);
    this.pending = true;
    this.button.setAttribute("aria-busy", "true");

    try {
      await this.service.patch(this.course.id, { likes });
    } catch {
      this.apply(before.liked, before.likes);
      this.error.textContent = i18n.t("like.error");
      this.error.hidden = false;
    } finally {
      this.pending = false;
      this.button.removeAttribute("aria-busy");
    }
  }
}
