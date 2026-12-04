<template>
  <section class="ticket" :class="`ticket-${statusKey}`">
    <div class="tk-strip"></div>

    <header class="tk-head">
      <span class="tk-brand">MATER DEI EVENTS</span>
      <span class="tk-status" :class="statusKey">{{ statusLabel }}</span>
    </header>

    <h2 v-if="title" class="tk-title">{{ title }}</h2>
    <p v-if="venue" class="tk-venue">
      <i class="fa-duotone fa-solid fa-location-dot"></i>
      {{ venue }}
    </p>

    <div class="tk-dash"></div>

    <div class="tk-cols">
      <div class="tk-field">
        <span class="tk-label">{{ t("show_date") }}</span>
        <b class="tk-value">{{ showDateText || "—" }}</b>
      </div>
      <div class="tk-field">
        <span class="tk-label">{{ t("show_time") }}</span>
        <b class="tk-value">{{ startTime || "—" }}</b>
      </div>
    </div>

    <div class="tk-field tk-seats-field">
      <span class="tk-label">{{ t("your_seats") }}</span>
      <b class="tk-seats">{{ seatLabel || "—" }}</b>
    </div>

    <div class="tk-cols">
      <div class="tk-field">
        <span class="tk-label">{{ t("ticket_holder") }}</span>
        <b class="tk-value tk-name">{{ name || "—" }}</b>
      </div>
      <div class="tk-field">
        <span class="tk-label">{{ t("booking_code") }}</span>
        <b class="tk-code">{{ code }}</b>
      </div>
    </div>

    <div class="tk-qr">
      <QrCanvas :text="shareUrl" :size="qr" />
      <span class="tk-scan">{{ t("ticket_scan") }}</span>
    </div>

    <p class="tk-hint">{{ t("ticket_hint") }}</p>

    <button class="btn tk-save" type="button" :disabled="saving" @click="save">
      <i
        :class="
          saving
            ? 'fa-solid fa-spinner fa-spin'
            : saved
              ? 'fa-duotone fa-solid fa-check'
              : 'fa-duotone fa-solid fa-download'
        "
      ></i>
      {{ saving ? t("ticket_saving") : saved ? t("ticket_saved") : t("ticket_save") }}
    </button>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import QrCanvas from "./QrCanvas.vue";
import { useI18n } from "../i18n.js";
import { downloadTicketPng } from "../ticketImage.js";

const props = defineProps({
  event: { type: Object, default: null },
  booking: { type: Object, required: true },
  statusKey: { type: String, default: "pending" },
  shareUrl: { type: String, default: "" },
});

const { t, lang } = useI18n();
const saving = ref(false);
const saved = ref(false);

const fields = computed(() => props.booking?.fields || {});
const ev = computed(() => props.event?.fields || {});

const title = computed(() => ev.value.Title || "");
const venue = computed(() => ev.value.Venue || "");
const startTime = computed(() => ev.value.StartTime || fields.value.ShowTime || "");
const showDateRaw = computed(() => ev.value.ShowDate || fields.value.ShowDate || "");
const name = computed(() => fields.value.CustomerName || "");
const code = computed(() => fields.value.BookingCode || "");
const qr = computed(() => (window.innerWidth < 420 ? 150 : 170));

const seatLabel = computed(() => {
  let arr = fields.value.Seats;
  if (typeof arr === "string") {
    try {
      arr = JSON.parse(arr);
    } catch {
      arr = [];
    }
  }
  return Array.isArray(arr) ? arr.join(" · ") : "";
});

const showDateText = computed(() => {
  const raw = String(showDateRaw.value || "").slice(0, 10);
  if (!raw) return "";
  const d = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString(lang.value === "th" ? "th-TH" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
});

const statusLabel = computed(() => {
  const key = { confirmed: "confirmed", cancelled: "cancelled" }[props.statusKey] || "pending";
  return t(key);
});

async function save() {
  if (saving.value) return;
  saving.value = true;
  try {
    await downloadTicketPng({
      title: title.value,
      venue: venue.value,
      showDate: showDateText.value,
      startTime: startTime.value,
      seats: seatLabel.value ? seatLabel.value.split(" · ") : [],
      name: name.value,
      code: code.value,
      statusKey: props.statusKey,
      statusLabel: statusLabel.value,
      shareUrl: props.shareUrl,
      labels: {
        showDate: t("show_date"),
        showTime: t("show_time"),
        seats: t("your_seats"),
        holder: t("ticket_holder"),
        code: t("booking_code"),
        hint: t("ticket_hint"),
      },
    });
    saved.value = true;
    setTimeout(() => (saved.value = false), 2500);
  } catch (e) {
    console.error("ticket download failed", e);
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.ticket {
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 0 1.1rem 1.1rem;
  text-align: left;
  overflow: hidden;
  box-shadow: var(--shadow);
}
.tk-strip {
  height: 5px;
  margin: 0 -1.1rem 0.9rem;
  background: var(--accent);
}
.ticket-cancelled .tk-strip {
  background: var(--danger);
}
.ticket-pending .tk-strip {
  background: var(--pending);
}
.tk-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.tk-brand {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--accent);
}
.tk-status {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  border: 1px solid var(--border);
}
.tk-status.confirmed {
  color: var(--free);
  border-color: rgba(46, 160, 67, 0.5);
}
.tk-status.pending {
  color: var(--pending);
  border-color: rgba(227, 179, 65, 0.5);
}
.tk-status.cancelled {
  color: var(--danger);
  border-color: var(--danger-border);
}
.tk-title {
  margin: 0.55rem 0 0.15rem;
  font-size: 1.32rem;
  line-height: 1.25;
  font-weight: 700;
  color: var(--text);
}
.tk-venue {
  margin: 0;
  font-size: 0.82rem;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.tk-venue i {
  color: var(--accent);
  font-size: 0.72rem;
}
.tk-dash {
  border-top: 1px dashed var(--border);
  margin: 0.85rem 0;
}
.tk-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}
.tk-field {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}
.tk-seats-field {
  margin-top: 0.7rem;
}
.tk-label {
  font-size: 0.6rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--muted);
}
.tk-value {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
}
.tk-seats {
  font-size: 1.45rem;
  font-weight: 700;
  color: var(--accent);
  overflow-wrap: anywhere;
}
.tk-name {
  font-size: 0.92rem;
}
.tk-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1rem;
  letter-spacing: 0.04em;
  color: var(--text);
}
.tk-qr {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.9rem;
}
.tk-scan {
  font-size: 0.66rem;
  color: var(--muted);
}
.tk-hint {
  margin: 0.6rem 0 0.8rem;
  font-size: 0.72rem;
  color: var(--muted);
  text-align: center;
}
.tk-save {
  width: 100%;
  justify-content: center;
}
</style>
