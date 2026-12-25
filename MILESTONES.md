# Milestones — Explain Your Design

## M0 — Proposal (Week 3)

**Which story did you cut from the MVP, and why?**

I cut the in-app ordering workflow (placing orders and sellers updating order and delivery status). It would have added two extra entities (`Order` and `OrderItem`), a status lifecycle, stock-deduction validation, and additional authorization rules—effectively a second application on top of produce tracking. Farmers still need equipment and seller contact details, so HappyFarm focuses on catalog discovery and displays seller phone, email, and location to logged-in farmers to arrange purchases directly.

---

## M1 — Frontend Prototype (Week 5)

**What state lives in the store and what stays inside a component? Why?**

- **In Pinia stores (`session`, `batches`, `products`):** Shared domain entities (`produceBatches`, `qualityChecks`, `products`, `sellers`), async request status (`idle | loading | error | success`), API error messages, and the active user role (`farmer` vs `seller`). Multiple views and the global router guard read and update this state (for example, creating a batch on `/batches/new` updates the list on `/`, recording a quality check on `/batches/:id` updates the batch's computed condition everywhere, and the navbar role switcher controls route guards and visible actions).
- **Inside components (`BatchListView`, `EquipmentListView`, `BatchForm`, `QualityCheckForm`, `ProductForm`):** Ephemeral UI state such as search/category filter inputs (`search`, `category`), local form drafts (`form`, `submitted`), and per-submission `pending` flags. No other screen needs these temporary inputs, and keeping them local ensures they reset cleanly when leaving a form or view.
