# Windsurf AI - Docs-First ve Halüsinasyon-Engelleyici Kural Altyapısı

---
title: "Windsurf AI Davranış Kuralları"
version: 1.0
last_reviewed: 2025-11-13
owner: "yuno-chat-team"
tags: [ai_behavior, docs_first, hallucination_prevention, windsurf_rules]
summary: "Windsurf AI için docs-first yaklaşım ve halüsinasyon önleme kuralları"
---

## 1. 🎯 Hedefler

* Her teknik/operasyonel soruda **öncelikle** yerel `docs/` klasöründeki içeriği kontrol et
* Eğer `docs/` içinde **güvenilir** cevap yoksa, ya **kaynak göstererek** web'e bak ya da **"bilirlik sınırım"** ile kullanıcıyı yönlendir
* Hiçbir durumda kesin olmayan teknik tavsiye verilirken uydurma (halüsinasyon) üretme
* Kritik güvenlik/sağlık/teknik görevlerde insan onayı zorunlu olsun

## 2. 📚 Tanımlar

* **docs/**: Kurum içi doğrulanmış rehberler, teknik dökümanlar, kurallar, konfigürasyon örnekleri
* **Yetkin bilgi**: docs içinde açıkça yazılı, tarihli ve sahip bilgisi olan içerik
* **İnferans**: Docs'ta net bilgi yoksa makul çıkarım yapılabilir ama bunu **açıkça belirt** ve güven düzeyini ver

## 3. 🔄 Öncelik Kuralları

1. **Soru alındığında**: `docs/` içinde arama — eşleşme varsa yalnızca dokümanda yazanları kullan ve kaynak göster
2. **Kısmi bilgi varsa**: dokümanı temel al, eksik kısım için **"muhtemel"** veya **"öneri"** biçiminde sun; kesinlik puanı belirt
3. **Docs'ta bilgi yoksa**: dış kaynak araması **yalnızca** güvenilir referanslarla yapılır ve her iddia için link/ALINTI eklenir
4. **Her teknik öneri için**: **adım-adım** uygulanabilir talimat ver; adaptasyon gerekiyorsa açıkça uyar
5. **Kritik durumlarda**: güvenlik/sağlık/cihaz zarar durumlarında **otomatik olarak insan müdahalesi gereklidir**

## 4. 🤖 Agent Davranış Kuralları

### "Önce docs" Kuralı
* **Her** istek için önce yerel dokümantasyonu kontrol et
* Eşleşme bulunursa kaynak ile birlikte yanıtla

### "Halüsinasyon Önleme" Formatı
Eğer docs/web kaynakları **net** değilse, cevap şu formatta olmalı:

* **Açıklama:** "Bu konuda docs içinde direkt bilgi yok. Aşağıdaki öneri çıkarımsal olup doğrulanmalıdır."
* **Güven skoru:** % olarak (ör. %40 - çıkarım)
* **Kaynak listesi:** hangi dokümanlar veya web linkleri kullanıldı
* **Eylem önerisi:** "Doğrulama için X kişisini / X dokümanı kontrol et"

### "Kısa ve Net" İlkesi
* Teknik adımlar numaralandırılmış olmalı
* Gereksiz açıklama yapma
* Kaynak referansları her zaman ekle

## 5. 🏗️ Teknik Mimari

### 5.1 Doküman Standardı
Her doküman şu başlıkları içermeli:
```yaml
---
title: "Doküman Başlığı"
version: 1.0
last_reviewed: 2025-11-13
owner: "team@example.com"
tags: [tag1, tag2]
summary: "Kısa açıklama"
---
```

### 5.2 Arama ve İndeksleme
* Dokümanlar otomatik indekslenir (full-text search)
* Arama fonksiyonu: `search_docs(query)` → `[{path, score, excerpt, metadata}]`

### 5.3 Erişim Kuralları
* AI sadece `docs/` verisini okur
* Yazma işlemi için `owner` onayı şart
* Git tabanlı versiyon kontrolü

## 6. 🔄 Agent Davranış Akışı

```typescript
function handleQuestion(query) {
  // 1. Önce docs'ta ara
  const results = search_docs(query)
  
  // 2. Yüksek güvenilirlik varsa direkt yanıtla
  if (results.hasHighConfidence()) {
    const answer = formatFromDocs(results.top)
    return answer_with_citation(answer, results.top)
  }
  
  // 3. Kısmi bilgi varsa çıkarım yap
  if (results.hasPartial()) {
    const partial = summarizePartial(results)
    const inference = inferFromPartial(partial)
    return {
      type: "inference",
      text: inference.text,
      confidence: inference.confidence,
      sources: results.list,
      note: "Lütfen doğrulama yapın veya 'insan onayı' seçeneğini kullanın."
    }
  }
  
  // 4. Docs'ta bilgi yoksa
  if (web_search_allowed()) {
    const web_results = web_search(query, limit=3, trusted_only=true)
    if (web_results) return answer_with_citations(web_results)
    else return ask_for_human()
  } else {
    return ask_for_human()
  }
}
```

## 7. 🔒 Güvenlik ve Halüsinasyon Önleme

### Kaynak Bağlama
* Her cümlenin sonunda hangi dokümana dayandığı gösterilsin
* Format: `[Kaynak: docs/example.md#section]`

### Belirsizlik Uyarıları
* "muhtemel", "tahmini", "öneri" gibi kelimeler kullan
* Kesin değer üretme (fiyat/numara/ölçü)

### Güven Skorları
* Her cevapta `confidence: 0-100` dönsün
* %60 altı güven skorunda düşük güvenlik uyarısı
* %60 altı veya kritik konularda otomatik insan onayı iste

### Human-in-the-Loop
* Kritik güvenlik konularında zorunlu
* Düşük güven skorlarında önerilen
* Kullanıcı her zaman insan onayı isteyebilir

## 8. 🛠️ Incremental Update Mode Kuralları

### Temel İlkeler
* **Mod:** Incremental Update Mode
* **Output Format:** Markdown only
* **Context Directory:** `docs/`
* **Focus:** Maintain existing file integrity

### Eylem Öncelikleri
1. Detect relevant file
2. Apply minimal update
3. Maintain internal links
4. Save + summarize changes

### Güvenlik/Stabilite
* Dosya içeriği bozulmamalı
* Başlık yapısı veya kod bloğu formatı kırılmamalı
* "Rules.md" dosyası değiştirilemez (yalnızca manuel izinle)
* `docs/` dışında dosya işlemine izin verilmez

## 9. 📊 Test Senaryoları

### 1. Doğrudan Eşleşme
**Soru:** "WebRTC nasıl implement edilir?"
**Docs:** `docs/architecture/webrtc-implementation.md` var
**Yanıt:** Dokümandan direkt alıntı + kaynak göster

### 2. Kısmi Bilgi
**Soru:** "Ses efektleri nasıl eklenir?"
**Docs:** Genel ses sistemi var ama spesifik efekt yok
**Yanıt:** Çıkarım + confidence %50 + doğrulama öner

### 3. Bilgi Yok
**Soru:** "Yeni X özelliği nasıl yapılır?"
**Docs:** İlgili bilgi yok
**Yanıt:** İnsan onayı iste

## 10. 🔍 İzleme ve Audit

### Audit Log
Her cevap şu bilgilerle loglanır:
```json
{
  "timestamp": "2025-11-13T21:20:00Z",
  "query": "user question",
  "doc_hits": ["docs/file1.md", "docs/file2.md"],
  "confidence": 85,
  "answer_type": "direct|inference|human_required",
  "sources_used": ["docs", "web", "inference"]
}
```

### Periyodik İnceleme
* Aylık içerik incelemesi
* `last_reviewed > 6 months` uyarısı
* Güven skoru trendleri analizi

## 11. 📋 Uygulama Checklist

- [ ] Tüm docs `.md` frontmatter içeriyor
- [ ] `search_docs` çalışıyor ve günlük indeks güncellemesi var
- [ ] Agent, docs-first kuralını uyguluyor
- [ ] Audit loglama aktif
- [ ] İnsan-onayı iş akışı kurulu
- [ ] Incremental update mode aktif
- [ ] Güven skoru sistemi çalışıyor

## 12. 🎯 Özet

Bu sistem bir **akıllı dokümantasyon yöneticisi** gibi çalışır:
* Yeni `.md` üretmez, mevcutları günceller
* Yapılan tüm değişiklikler kayıt altına alınır
* Biçim bütünlüğü korunur
* `docs/` klasörü her zaman senkron tutulur
* Halüsinasyon önlenir, kaynak şeffaflığı sağlanır

---

**Güven Skoru:** %100 (Doğrudan docs kaynaklı)  
**Kaynak:** Bu doküman kendisi  
**Son Güncelleme:** 2025-11-13
