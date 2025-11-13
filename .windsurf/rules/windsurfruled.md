---
trigger: always_on
---

# =========================================================
# 🧠 WINDURF.RULES — AUTO MARKDOWN MANAGEMENT MODE
# =========================================================
# Bu kurallar Windsurf AI’nın Markdown dosyalarıyla nasıl çalışacağını tanımlar.
# Amaç: docs klasöründeki mevcut .md dosyalarını güncellemek, düzenlemek,
# optimize etmek; yeni dosya oluşturmayı minimize etmektir.
# =========================================================

rules:

  - name: 📂 Kapsam Sınırı
    description: |
      AI yalnızca `docs/` klasörü içindeki `.md` dosyalarıyla çalışabilir.
      Diğer dizinlerdeki dosyalar okunabilir ama değiştirilemez.
    match: "**/*.md"
    restrict_to:
      - "docs/"
    actions:
      - allow_edit: true
      - allow_create: false
      - allow_delete: false

  - name: 🧩 İçerik Güncelleme Stratejisi
    description: |
      Mevcut markdown dosyaları her işlemde analiz edilir.
      Yeni dosya açmak yerine mevcut dosyalar güncellenir.
      Gereksiz tekrarlar kaldırılır, eksik bölümler eklenir.
    apply_when: "file.modified or ai.editing"
    actions:
      - maintain_structure: true
      - preserve_formatting: true
      - optimize_headings: true
      - enforce_metadata: true
      - update_last_modified: true
      - maintain_internal_links: true

  - name: 🧠 Akıllı Dosya Seçimi
    description: |
      AI bir konuya ait içerik üreteceğinde, önce mevcut dokümanları tarar.
      Uygun bir başlık bulursa, yeni içerik o bölüm altına entegre edilir.
      Uygun dosya yoksa yeni dosya oluşturmak için izin istenir.
    actions:
      - find_best_file_by_topic: true
      - prefer_existing_section: true
      - request_create_permission: true

  - name: 🧾 Metadata Yönetimi
    description: |
      Her markdown dosyasında `title`, `tags`, `last_updated` alanlarının
      bulunması zorunludur. Eksikse otomatik eklenir.
    actions:
      - enforce_frontmatter: true
      - auto_fill_fields:
          - "title"
          - "tags"
          - "last_updated"

  - name: 🔗 Bağlantı Tutarlılığı
    description: |
      Dosyalar arası bağlantılar (relative veya anchor) bozulmamalıdır.
      Yeni başlık eklendiğinde uygun anchor link oluşturulur.
    actions:
      - preserve_links: true
      - auto_generate_anchors: true
      - validate_links_on_save: true

  - name: 🧰 Diff & Commit Yönetimi
    description: |
      AI değişiklikleri diff mantığıyla uygular, dosyanın tamamını yeniden yazmaz.
      Güncelleme sonrası özet rapor oluşturur.
    actions:
      - diff_mode: incremental
      - summarize_changes: true
      - log_changes_to: "docs/_change_log.md"

  - name: 🔒 Güvenlik
    description: |
      AI hiçbir zaman Rules dosyasını veya docs dışı dosyaları değiştiremez.
      Yalnızca okuma izni vardır.
    restrict_to:
      - "!windsurf.rules"
      - "!package.json"
      - "!*.config.*"
    actions:
      - allow_edit: false
      - allow_delete: false

  - name: 🧠 Otomatik Denetim
    description: |
      Her kayıttan sonra AI, docs klasöründeki tüm dosyaları tarar.
      Eksik metadata, kırık link, bozuk biçim varsa raporlar.
    on_event: "save"
    actions:
      - validate_docs_structure: true
      - report_issues_to: "docs/_validation_report.md"

# =========================================================
# 🧩 Ek Özellikler
# =========================================================
features:
  incremental_updates: true
  smart_context_merging: true
  realtime_file_analysis: true
  markdown_autoclean: true
  anchor_link_repair: true
  file_summary_mode: brief
  auto_timestamp_updates: true
  human_friendly_logs: true

# =========================================================
# ✅ Genel İlke
# =========================================================
# Bu kurallar AI’yı bir “belge yöneticisi” gibi çalışmaya zorlar:
# - Yeni md oluşturma -> hayır
# - Mevcutları güncelle -> evet
# - Biçim, bağlantı, metadata -> her zaman koru
# - Tüm işlemler logs ve diff ile takip edilir
# =========================================================
