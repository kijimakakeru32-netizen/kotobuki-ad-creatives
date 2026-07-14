(function () {
  "use strict";

  var data = window.AD_CREATIVES;
  if (!data || !Array.isArray(data.categories)) return;

  function categoryLink(category) {
    return "category.html?utm=" + encodeURIComponent(category.utm);
  }

  function renderCategoryCards() {
    var grid = document.getElementById("category-grid");
    if (!grid) return;

    grid.innerHTML = data.categories
      .map(function (category, index) {
        return (
          '<a class="category-card" href="' +
          categoryLink(category) +
          '" style="--category-accent:' +
          category.accent +
          ";--category-wash:" +
          category.wash +
          '" aria-label="' +
          category.title +
          "のクリエイティブを見る、UTM " +
          category.utm +
          '">' +
          '<div class="category-image-wrap">' +
          '<span class="category-index" aria-hidden="true">0' +
          (index + 1) +
          "</span>" +
          '<img class="category-image" src="' +
          category.image +
          '" alt="' +
          category.imageAlt +
          '" />' +
          '<span class="category-count">' +
          category.creatives.length +
          "セット</span>" +
          "</div>" +
          '<div class="category-card-body">' +
          '<p class="category-description">' +
          category.description +
          "</p>" +
          '<h3 class="category-title">' +
          category.title +
          "</h3>" +
          '<div class="category-meta">' +
          '<span class="utm-chip"><span>UTM</span><code>' +
          category.utm +
          "</code></span>" +
          '<span class="card-action" aria-hidden="true">見る <b>→</b></span>' +
          "</div>" +
          "</div>" +
          "</a>"
        );
      })
      .join("");
  }

  function renderMediaVariant(category, creative, media, variantClass) {
    var accessibleLabel =
      category.title + " " + creative.title + " " + media.label;
    var ratio = variantClass === "variant-feed" ? "1:1" : "9:16";
    var mediaElement =
      creative.mediaType === "image"
        ? '<img class="creative-image" src="' +
          media.src +
          '" loading="lazy" decoding="async" alt="' +
          accessibleLabel +
          'の静止画" />'
        : '<video class="creative-video" data-src="' +
          media.src +
          '" poster="' +
          category.image +
          '" autoplay muted loop playsinline preload="metadata" aria-label="' +
          accessibleLabel +
          '"></video><span class="video-loading" aria-hidden="true">LOADING</span>';

    return (
      '<figure class="creative-variant ' +
      variantClass +
      '">' +
      '<figcaption><strong>' +
      media.label +
      "</strong><span>" +
      ratio +
      "</span></figcaption>" +
      '<div class="video-stage">' +
      mediaElement +
      "</div>" +
      "</figure>"
    );
  }

  function renderCreativeNotice(notice) {
    if (!notice) return "";

    return (
      '<aside class="creative-notice">' +
      '<div class="creative-notice-heading">' +
      '<span>● ' +
      notice.label +
      "</span>" +
      "<h4>" +
      notice.title +
      "</h4>" +
      "</div>" +
      '<div class="creative-notice-body">' +
      notice.paragraphs
        .map(function (paragraph) {
          return "<p>" + paragraph + "</p>";
        })
        .join("") +
      "</div>" +
      "</aside>"
    );
  }

  function renderCreativeCard(category, creative) {
    var isVideo = creative.mediaType === "video";
    var headerControl = isVideo
      ? '<button class="playback-toggle" type="button" aria-pressed="false" aria-label="' +
        creative.title +
        'の2本を一時停止">一時停止</button>'
      : '<span class="media-type-badge">静止画</span>';

    return (
      '<article class="creative-card' +
      (creative.notice ? " has-notice" : "") +
      '" ' +
      (isVideo ? "data-video-set" : "data-image-set") +
      ">" +
      '<header class="creative-set-header">' +
      '<div><span class="creative-number">No.' +
      creative.number +
      "</span><h3>" +
      creative.title +
      "</h3></div>" +
      headerControl +
      "</header>" +
      '<div class="creative-media-pair">' +
      renderMediaVariant(category, creative, creative.feed, "variant-feed") +
      renderMediaVariant(category, creative, creative.vertical, "variant-vertical") +
      "</div>" +
      renderCreativeNotice(creative.notice) +
      '<div class="creative-card-body">' +
      '<dl class="creative-meta">' +
      "<div><dt>セット</dt><dd>" +
      creative.title +
      "</dd></div>" +
      "<div><dt>素材</dt><dd>" +
      (isVideo ? "動画" : "静止画") +
      "</dd></div>" +
      "<div><dt>UTM</dt><dd><code>" +
      category.utm +
      "</code></dd></div>" +
      "</dl>" +
      "</div>" +
      "</article>"
    );
  }

  function setupVideoPlayback() {
    var cards = Array.from(document.querySelectorAll("[data-video-set]"));
    var reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    function updateButton(card, paused) {
      var button = card.querySelector(".playback-toggle");
      var title = card.querySelector("h3").textContent;
      if (!button) return;

      button.textContent = paused ? "再生" : "一時停止";
      button.setAttribute("aria-pressed", String(paused));
      button.setAttribute(
        "aria-label",
        title + (paused ? "の2本を再生" : "の2本を一時停止"),
      );
    }

    function ensureVideoSource(video) {
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;

      if (!video.getAttribute("src")) {
        video.setAttribute("src", video.dataset.src);
        video.load();
      }
    }

    function playCard(card) {
      if (card.dataset.manualPaused === "true" || document.hidden) return;

      card.querySelectorAll("video").forEach(function (video) {
        ensureVideoSource(video);
        var playRequest = video.play();

        if (playRequest && typeof playRequest.catch === "function") {
          playRequest.catch(function () {
            card.classList.add("needs-playback");
            updateButton(card, true);
          });
        }
      });

      card.classList.remove("is-paused");
      updateButton(card, false);
    }

    function pauseCard(card, manual) {
      card.querySelectorAll("video").forEach(function (video) {
        video.pause();
      });

      if (manual) card.dataset.manualPaused = "true";
      card.classList.add("is-paused");
      updateButton(card, true);
    }

    cards.forEach(function (card) {
      card.querySelectorAll("video").forEach(function (video) {
        video.muted = true;
        video.defaultMuted = true;

        video.addEventListener("playing", function () {
          video.closest(".video-stage").classList.add("is-playing");
          card.classList.remove("needs-playback");
        });

        video.addEventListener("error", function () {
          var stage = video.closest(".video-stage");
          stage.classList.add("has-error");
          stage.querySelector(".video-loading").textContent = "再生できません";
        });
      });

      card
        .querySelector(".playback-toggle")
        .addEventListener("click", function () {
          var videos = Array.from(card.querySelectorAll("video"));
          var isPlaying = videos.some(function (video) {
            return !video.paused;
          });

          if (isPlaying) {
            pauseCard(card, true);
          } else {
            card.dataset.manualPaused = "false";
            playCard(card);
          }
        });
    });

    if (reduceMotion) {
      cards.forEach(function (card) {
        card.dataset.manualPaused = "true";
        card.classList.add("is-paused");
        updateButton(card, true);
      });
      return;
    }

    if (!("IntersectionObserver" in window)) {
      cards.forEach(playCard);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var card = entry.target;
          card.dataset.inView = String(entry.isIntersecting);

          if (entry.isIntersecting) {
            playCard(card);
          } else {
            pauseCard(card, false);
          }
        });
      },
      { rootMargin: "220px 0px", threshold: 0.08 },
    );

    cards.forEach(function (card) {
      observer.observe(card);
    });

    document.addEventListener("visibilitychange", function () {
      cards.forEach(function (card) {
        if (document.hidden) {
          card.querySelectorAll("video").forEach(function (video) {
            video.pause();
          });
        } else if (card.dataset.inView === "true") {
          playCard(card);
        }
      });
    });
  }

  function renderCategoryDetail() {
    var detail = document.getElementById("category-detail");
    if (!detail) return;

    var params = new URLSearchParams(window.location.search);
    var utm = params.get("utm") || "";
    var category = data.categories.find(function (item) {
      return item.utm === utm;
    });

    if (!category) {
      document.title = "カテゴリが見つかりません | KOTOBUKI";
      detail.innerHTML =
        '<section class="empty-state">' +
        '<p class="eyebrow">NOT FOUND</p>' +
        "<h1>カテゴリが見つかりません</h1>" +
        "<p>URLをご確認いただくか、カテゴリ一覧から選び直してください。</p>" +
        '<a class="primary-button" href="./">カテゴリ一覧へ戻る</a>' +
        "</section>";
      return;
    }

    document.title = category.title + "の広告クリエイティブ | KOTOBUKI";
    document.documentElement.style.setProperty(
      "--active-accent",
      category.accent,
    );
    document.documentElement.style.setProperty("--active-wash", category.wash);

    detail.innerHTML =
      '<section class="detail-hero">' +
      '<div class="detail-hero-inner">' +
      '<div class="detail-copy">' +
      '<a class="back-link" href="./"><span aria-hidden="true">←</span> カテゴリ一覧に戻る</a>' +
      '<p class="eyebrow">CATEGORY / ' +
      category.utm.toUpperCase() +
      "</p>" +
      "<h1>" +
      category.title +
      "</h1>" +
      '<p class="detail-description">' +
      category.description +
      "をバージョン順に掲載しています。</p>" +
      '<div class="detail-tags">' +
      '<span class="utm-chip large"><span>UTM</span><code>' +
      category.utm +
      "</code></span>" +
      '<span class="item-count"><strong>' +
      category.creatives.length +
      "</strong> SETS</span>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="creative-section" aria-labelledby="creative-heading">' +
      '<div class="section-heading">' +
      '<div><p class="section-kicker">CREATIVE LIST</p><h2 id="creative-heading">番号別クリエイティブ</h2></div>' +
      "<p>各バージョンをフィード型・縦型のセットで掲載しています</p>" +
      "</div>" +
      '<div class="creative-grid">' +
      category.creatives
        .map(function (creative) {
          return renderCreativeCard(category, creative);
        })
        .join("") +
      "</div>" +
      '<div class="replacement-note">' +
      '<span class="replacement-icon" aria-hidden="true">▶</span>' +
      "<div><strong>自動再生について</strong>" +
      "<p>動画セットは表示中に無音で自動再生され、最後まで再生すると先頭から繰り返します。静止画セットは同じレイアウトで比較できます。</p></div>" +
      "</div>" +
      "</section>";

    setupVideoPlayback();
  }

  var page = document.body.getAttribute("data-page");
  if (page === "categories") renderCategoryCards();
  if (page === "category") renderCategoryDetail();
})();
