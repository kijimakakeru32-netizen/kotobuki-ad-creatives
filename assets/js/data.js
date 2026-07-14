function versionRange(start, end) {
  return Array.from({ length: end - start + 1 }, function (_, index) {
    return start + index;
  });
}

function buildCreativeSets(categoryId, versions, mediaType) {
  var extension = mediaType === "image" ? "png" : "mp4";

  return versions.map(function (version) {
    var number = String(version).padStart(2, "0");

    return {
      number: number,
      title: "バージョン" + version,
      mediaType: mediaType,
      feed: {
        label: "フィード型",
        src: "media/" + categoryId + "/" + number + "-feed." + extension,
      },
      vertical: {
        label: "縦型",
        src:
          "media/" + categoryId + "/" + number + "-vertical." + extension,
      },
    };
  });
}

function addCreativeNotice(creativeSets, version, notice) {
  var targetNumber = String(version).padStart(2, "0");

  return creativeSets.map(function (creative) {
    if (creative.number === targetNumber) {
      creative.notice = notice;
    }

    return creative;
  });
}

window.AD_CREATIVES = {
  categories: [
    {
      id: "katakori",
      title: "肩こり",
      utm: "katakori",
      image: "assets/images/category-katakori.png",
      imageAlt: "肩に手を添える人物のイメージ",
      accent: "#ce6e3d",
      wash: "#f8e8df",
      description: "肩まわりのお悩みに向けた広告",
      creatives: buildCreativeSets(
        "katakori",
        versionRange(1, 12),
        "video",
      ).concat(buildCreativeSets("katakori", [14, 15, 16], "image")),
    },
    {
      id: "jiritu",
      title: "自律神経",
      utm: "jiritu",
      image: "assets/images/category-jiritu.png",
      imageAlt: "穏やかに呼吸する人物のイメージ",
      accent: "#397b6a",
      wash: "#e1f0eb",
      description: "心身のバランスのお悩みに向けた広告",
      creatives: addCreativeNotice(
        buildCreativeSets("jiritu", versionRange(1, 15), "video"),
        15,
        {
          label: "運用上の注意",
          title: "自律神経グループでの「姿勢リセット」広告テストの意図",
          paragraphs: [
            "「姿勢リセット」の広告を「自律神経」のグループに含めてテストしているのは、過去に単独のグループで広告を出稿した際に成果が悪化した経験があるためです。",
            "これは、広告グループをまとめることで、より広範な顧客層にリーチし、効果的な成果を得るための戦略的な判断です。もし「姿勢リセット」が単独で高い成果を出すことが確認されれば、将来的には独立した新しいグループとして運用することも検討されます。",
            "このグループ分けは、あくまでメタ広告のシステム上での判別であり、実際の施術内容や顧客の悩みに直接関連するものではありません。広告のグループ分けは、効果的な広告運用と顧客獲得のための手段として用いられています。",
          ],
        },
      ),
    },
    {
      id: "zutuu",
      title: "頭痛",
      utm: "zutuu",
      image: "assets/images/category-zutuu.png",
      imageAlt: "こめかみに手を添える人物のイメージ",
      accent: "#626b9e",
      wash: "#e9eaf4",
      description: "頭まわりのお悩みに向けた広告",
      creatives: buildCreativeSets(
        "zutuu",
        versionRange(1, 14),
        "video",
      ).concat(buildCreativeSets("zutuu", [16, 17, 18], "image")),
    },
  ],
};
