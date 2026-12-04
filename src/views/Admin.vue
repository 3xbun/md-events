<template>
  <div class="page admin">
    <h1 class="page-title">{{ t("admin") }}</h1>

    <!-- PIN gate -->
    <section v-if="!unlocked" class="card pin-card">
      <p class="hint">{{ t("admin_hint") }}</p>
      <div class="field">
        <label>{{ t("pin_label") }}</label>
        <input
          v-model.trim="pin"
          type="password"
          inputmode="numeric"
          maxlength="6"
          @keyup.enter="unlock"
        />
      </div>
      <button class="btn btn-primary" @click="unlock">
        <i class="fa-duotone fa-solid fa-lock-open"></i>
        {{ t("admin") }}
      </button>
      <div v-if="pinError" class="error">{{ t("pin_error") }}</div>
    </section>

    <template v-else>
      <!-- event form -->
      <section class="card form-section">
        <h2 class="section-title">
          <i class="fa-duotone fa-solid" :class="editingId ? 'fa-pen' : 'fa-plus'"></i>
          {{ editingId ? t("edit_event") : t("new_event") }}
        </h2>
        <div class="field">
          <label>{{ t("event_name") }}</label>
          <input v-model.trim="form.Title" type="text" />
        </div>
        <div class="field">
          <label>{{ t("venue") }}</label>
          <input v-model.trim="form.Venue" type="text" />
        </div>
        <div class="poster-box">
          <div class="poster-box-head">
            <span class="section-title">
              <i class="fa-duotone fa-solid fa-image"></i>
              {{ t("poster") }}
            </span>
          </div>
          <div class="poster-editor">
            <div class="poster-preview">
              <img v-if="form.Poster" :src="form.Poster" alt="Poster preview" />
              <div v-else class="poster-empty">
                <i class="fa-duotone fa-solid fa-masks-theater"></i>
                <span>3 : 4</span>
              </div>
            </div>
            <div class="poster-controls">
              <label class="btn btn-sm poster-upload-btn">
                <i class="fa-duotone fa-solid fa-upload"></i>
                {{ t("poster_upload") }}
                <input
                  type="file"
                  accept="image/*"
                  class="sr-only"
                  @change="onPosterFile"
                />
              </label>
              <input
                v-model.trim="form.Poster"
                type="url"
                class="poster-url-input"
                :placeholder="t('poster_url_placeholder')"
              />
              <button
                v-if="form.Poster"
                type="button"
                class="btn btn-sm danger"
                @click="form.Poster = ''"
              >
                <i class="fa-duotone fa-solid fa-trash"></i>
                {{ t("poster_remove") }}
              </button>
            </div>
          </div>
        </div>
        <div class="desc-box">
          <div class="desc-box-head">
            <span class="section-title">
              <i class="fa-duotone fa-solid fa-align-left"></i>
              {{ t("description") }}
            </span>
            <span class="hint">{{ t("description_hint") }}</span>
          </div>
          <div class="rt-toolbar">
            <button type="button" title="Bold" @mousedown.prevent @click="fmt('bold')"><i class="fa-solid fa-bold"></i></button>
            <button type="button" title="Italic" @mousedown.prevent @click="fmt('italic')"><i class="fa-solid fa-italic"></i></button>
            <button type="button" title="Underline" @mousedown.prevent @click="fmt('underline')"><i class="fa-solid fa-underline"></i></button>
            <button type="button" title="H2" @mousedown.prevent @click="fmtHeading('H2')">H2</button>
            <button type="button" title="H3" @mousedown.prevent @click="fmtHeading('H3')">H3</button>
            <button type="button" title="Bulleted list" @mousedown.prevent @click="fmt('insertUnorderedList')"><i class="fa-solid fa-list-ul"></i></button>
            <button type="button" title="Numbered list" @mousedown.prevent @click="fmt('insertOrderedList')"><i class="fa-solid fa-list-ol"></i></button>
            <span class="rt-sep"></span>
            <button
              v-for="c in TEXT_COLORS"
              :key="c"
              type="button"
              class="rt-color-dot"
              :style="{ background: c }"
              :title="c"
              @mousedown.prevent
              @click="fmtColor(c)"
            ></button>
            <label
              class="rt-color-pick"
              :style="{ background: paintText }"
              title="Custom color"
            >
              A
              <input v-model="paintText" type="color" @mousedown.stop @change="fmtColor(paintText)" />
            </label>
            <button
              type="button"
              class="btn btn-sm"
              title="Clear formatting"
              @mousedown.prevent
              @click="fmt('removeFormat')"
            >
              {{ t("format_clear") }}
            </button>
          </div>
          <div ref="descEditor" class="rt-editor" contenteditable="true" :data-placeholder="t('description_placeholder')" :data-empty="!String(form.Description||'').trim()" @input="onDescInput"></div>
        </div>
        <div class="grid-3">
          <div class="field">
            <label>{{ t("show_date") }}</label>
            <input v-model="form.ShowDate" type="date" />
          </div>
          <div class="field">
            <label>{{ t("show_time") }}</label>
            <input v-model.trim="form.StartTime" type="text" placeholder="20:00" />
          </div>
          <div class="field">
            <label>{{ t("sale_opens") }}</label>
            <input v-model.trim="form.SaleStarts" type="datetime-local" />
          </div>
        </div>
        <div class="grid-3">
          <div class="field">
            <label>{{ t("base_price") }}</label>
            <input v-model.number="form.Price" type="number" min="0" />
          </div>
          <div class="field">
            <label>{{ t("total_rows") }}</label>
            <input v-model.number="form.TotalRows" type="number" min="1" max="100" />
          </div>
          <div class="field">
            <label>{{ t("max_column") }}</label>
            <input v-model.number="form.MaxColumn" type="number" min="1" max="26" />
          </div>
          <div class="field">
            <label>{{ t("max_seats") }}</label>
            <input v-model.number="form.MaxSeats" type="number" min="1" max="50" />
          </div>
        </div>

        <!-- front rows (per-event expansion: the first N rows, narrow) -->
        <div class="front-rows-box">
          <div class="front-rows-head">
            <span class="section-title">{{ t("front_rows") }}</span>
          </div>
          <p class="hint">{{ t("front_rows_hint") }}</p>
          <div class="grid-3">
            <div class="field">
              <label>{{ t("front_rows_count") }}</label>
              <input
                v-model.number="form.FrontCount"
                type="number"
                min="0"
                :max="Number(form.TotalRows) || 100"
                :disabled="!!editingId"
              />
            </div>
            <div class="field">
              <label>{{ t("front_rows_width") }}</label>
              <input
                v-model.number="form.FrontWidth"
                type="number"
                min="1"
                max="52"
                :disabled="!!editingId"
              />
            </div>
          </div>
          <div v-if="!editingId && frontOverflow" class="zones-warn">
            <i class="fa-duotone fa-solid fa-triangle-exclamation"></i>
            {{ t("front_rows_overflow") }}
          </div>
        </div>

        <!-- price zones -->
        <div class="zones-box">
          <div class="zones-head">
            <span class="section-title">{{ t("zones") }}</span>
            <button class="btn btn-sm" @click="addZone(false)">
              <i class="fa-duotone fa-solid fa-plus"></i>
              {{ t("zone_add") }}
            </button>
            <button class="btn btn-sm" @click="addZone(true)">
              <i class="fa-duotone fa-solid fa-lock"></i>
              {{ t("zone_add_locked") }}
            </button>
          </div>
          <div v-if="!form.Zones.length" class="zones-empty">
            {{ t("zones_empty") }}
          </div>
          <div v-for="(z, i) in form.Zones" :key="i" class="zone-card">
            <div class="zone-row">
              <select v-model="z.RowFrom">
                <option v-for="r in rowOptions" :key="r" :value="r">{{ r }}</option>
              </select>
              <span class="zone-dash">–</span>
              <select v-model="z.RowTo">
                <option v-for="r in rowOptions" :key="r" :value="r">{{ r }}</option>
              </select>
              <input
                v-model.number="z.Price"
                type="number"
                min="0"
                :placeholder="t('price')"
                :disabled="!!z.ReservedFor"
              />
              <button class="zone-remove" @click="removeZone(i)" aria-label="remove">
                <i class="fa-duotone fa-solid fa-xmark"></i>
              </button>
            </div>
            <div class="zone-row zone-row-2">
              <input
                v-model="z.Color"
                type="color"
                class="zone-color"
                :title="t('zone_color')"
              />
              <input
                v-model="z.SaleStarts"
                type="datetime-local"
                class="zone-sale"
                :title="t('sale_starts')"
              />
              <input
                v-model="z.ReservedFor"
                type="text"
                class="zone-reserved"
                :placeholder="t('reserved_for_placeholder')"
              />
              <label v-if="!z.ReservedFor" class="zone-finance-toggle" :title="t('finance_call_zone_hint')">
                <input v-model="z.FinanceCall" type="checkbox" />
                <i class="fa-duotone fa-solid fa-phone-volume"></i>
                <span>{{ t("finance_call_zone") }}</span>
              </label>
            </div>
          </div>
          <div v-if="uncoveredRows" class="zones-warn">
            <i class="fa-duotone fa-solid fa-triangle-exclamation"></i>
            {{ t("zones_uncovered", { rows: uncoveredRows }) }}
          </div>
        </div>

        <!-- finance payment instructions (replaces "finance will call") -->
        <div class="zones-box finance-instr-box">
          <div class="zones-head">
            <span class="section-title">
              <i class="fa-duotone fa-solid fa-circle-info"></i>
              {{ t("finance_instructions_title") }}
            </span>
          </div>
          <p class="hint">{{ t("finance_instructions_hint") }}</p>
          <textarea
            v-model="form.FinanceInstructions"
            class="finance-instr-input"
            rows="5"
            :placeholder="t('finance_instructions_placeholder')"
          ></textarea>
        </div>

        <!-- seat rules editor: paint individual seats on the live preview -->
        <div class="zones-box">
          <div class="zones-head">
            <span class="section-title">
              <i class="fa-duotone fa-solid fa-wand-magic-sparkles"></i>
              {{ t("seat_rules") }}
            </span>
          </div>
          <p class="hint">{{ t("seat_rules_hint") }}</p>
          <div class="paint-modes">
            <button
              class="btn btn-sm"
              :class="{ active: paintMode === 'price' }"
              @click="setPaintMode('price')"
            >
              <i class="fa-duotone fa-solid fa-tag"></i> {{ t("paint_price") }}
            </button>
            <button
              class="btn btn-sm"
              :class="{ active: paintMode === 'sale' }"
              @click="setPaintMode('sale')"
            >
              <i class="fa-duotone fa-solid fa-clock"></i> {{ t("paint_sale") }}
            </button>
            <button
              class="btn btn-sm"
              :class="{ active: paintMode === 'bundle' }"
              @click="setPaintMode('bundle')"
            >
              <i class="fa-duotone fa-solid fa-link"></i> {{ t("paint_bundle") }}
            </button>
            <button
              class="btn btn-sm"
              :class="{ active: paintMode === 'color' }"
              @click="setPaintMode('color')"
            >
              <i class="fa-duotone fa-solid fa-palette"></i> {{ t("paint_color") }}
            </button>
            <button
              class="btn btn-sm"
              :class="{ active: paintMode === 'erase' }"
              @click="setPaintMode('erase')"
            >
              <i class="fa-duotone fa-solid fa-eraser"></i> {{ t("paint_erase") }}
            </button>
          </div>
          <div v-if="paintMode === 'price'" class="paint-value">
            <label>{{ t("paint_price_value") }}</label>
            <input v-model.number="paintPrice" type="number" min="1" />
            <span class="hint">{{ t("paint_price_hint") }}</span>
          </div>
          <div v-if="paintMode === 'sale'" class="paint-value">
            <label>{{ t("paint_sale_value") }}</label>
            <input v-model="paintSale" type="datetime-local" />
            <span class="hint">{{ t("paint_sale_hint") }}</span>
          </div>
          <div v-if="paintMode === 'color'" class="paint-value">
            <label>{{ t("paint_color_value") }}</label>
            <input v-model="paintColor" type="color" class="zone-color" />
            <span class="hint">{{ t("paint_color_hint") }}</span>
          </div>
          <div v-if="paintMode === 'bundle'" class="paint-value">
            <label>{{ t("paint_bundle_value") }}</label>
            <div class="bundle-draft-seats">
              {{ bundleDraft.length ? bundleDraft.join(" + ") : t("bundle_draft_empty") }}
            </div>
            <div class="bundle-draft-row">
              <input
                v-model.number="bundlePrice"
                type="number"
                min="1"
                :placeholder="t('price')"
              />
              <button
                class="btn btn-sm btn-primary"
                :disabled="bundleDraft.length < 2 || !(Number(bundlePrice) > 0)"
                @click="saveBundleDraft"
              >
                <i class="fa-duotone fa-solid fa-link"></i> {{ t("bundle_make") }}
              </button>
            </div>
          </div>
          <div v-if="overrideList.length" class="rule-list">
            <span class="rule-list-title">{{ t("overrides") }}</span>
            <span v-for="o in overrideList" :key="o.seat" class="chip chip-rule">
              <span v-if="o.Color" class="rule-dot" :style="{ background: o.Color }"></span>
              {{ o.seat }}
              <em v-if="o.Price">{{ o.Price }} ฿</em>
              <em v-if="o.SaleStarts"><i class="fa-solid fa-clock"></i> {{ o.SaleStarts.replace('T', ' ') }}</em>
              <button class="chip-x" @click="delete form.Overrides[o.seat]">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </span>
          </div>
          <div v-if="form.Bundles.length" class="rule-list">
            <span class="rule-list-title">{{ t("bundles") }}</span>
            <span v-for="(b, i) in form.Bundles" :key="i" class="chip chip-rule">
              {{ b.Seats.join(" + ") }} <em>{{ b.Price }} ฿</em>
              <button class="chip-x" @click="removeBundle(i)">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </span>
          </div>
        </div>

        <!-- live seat-map preview (what the customer sees) -->
        <div class="preview-box">
          <div class="preview-head">
            <span class="section-title">
              <i class="fa-duotone fa-solid fa-eye"></i>
              {{ t(paintMode === 'off' ? 'preview_map' : 'preview_map_painting') }}
            </span>
          </div>
          <div class="preview-scroll">
            <SeatGrid
              :total-rows="Math.max(1, Math.floor(Number(form.TotalRows) || 16))"
              :max-column="Number(form.MaxColumn) || 26"
              :front-rows="previewFrontRows"
              :row-colors="previewRowColors"
              :reserved-rows="previewReserved"
              :locked-seats="previewLocked"
              :bundle-seats="previewBundles"
              :selected="previewSelected"
              :admin-mode="paintMode !== 'off'"
              @select="onPreviewSelect"
            />
          </div>
        </div>
        <div class="field">
          <label>{{ t("status") }}</label>
          <select v-model="form.IsActive">
            <option :value="true">{{ t("status_active") }}</option>
            <option :value="false">{{ t("status_inactive") }}</option>
          </select>
        </div>
        <div class="form-actions">
          <button
            v-if="editingId"
            class="btn btn-sm"
            @click="resetForm"
          >
            {{ t("cancel") }}
          </button>
          <button
            class="btn btn-primary btn-sm"
            :disabled="saving || !form.Title"
            @click="save"
          >
            {{ saving ? t("saving") : t("save_event") }}
          </button>
        </div>
      </section>

      <!-- event list -->
      <section class="card list-section">
        <div class="list-head">
          <h2 class="section-title">{{ t("browse_events") }}</h2>
          <span class="count">{{ events.length }}</span>
        </div>
        <div v-if="!events.length" class="state empty">
          {{ t("no_events") }}
        </div>
        <div v-else class="event-rows">
          <div v-for="ev in events" :key="ev.id" class="event-row">
            <div class="er-thumb">
              <img
                v-if="ev.fields.Poster"
                :src="ev.fields.Poster"
                :alt="ev.fields.Title"
              />
              <i v-else class="fa-duotone fa-solid fa-masks-theater"></i>
            </div>
            <div class="er-info">
              <span class="er-name">{{ ev.fields.Title }}</span>
              <span class="er-meta">
                {{ String(ev.fields.ShowDate || "").slice(0, 10) }} ·
                {{ ev.fields.StartTime }} · {{ formatPriceRange(ev) }} ฿ ·
                {{ t("seat_rows") }} {{ totalRowsOf(ev) }} × {{ ev.fields.MaxColumn }}
              </span>
            </div>
            <span class="pill" :class="ev.fields.IsActive ? 'on' : 'off'">
              {{ ev.fields.IsActive ? t("status_active") : t("status_inactive") }}
            </span>
            <span class="pill sold-pill" :class="soldPillClass(ev)">
              <i class="fa-duotone fa-solid fa-chair"></i>
              {{ soldSeats(ev) }} / {{ sellableCapacity(ev) }}
            </span>
            <div class="er-actions">
              <button
                class="btn btn-sm"
                :title="t('seat_view')"
                :aria-label="t('seat_view')"
                @click="openSeatView(ev)"
              >
                <i class="fa-duotone fa-solid fa-table-cells"></i>
              </button>
              <button class="btn btn-sm" @click="edit(ev)">
                <i class="fa-duotone fa-solid fa-pen"></i>
              </button>
              <button class="btn btn-sm" @click="duplicate(ev)">
                <i class="fa-duotone fa-solid fa-clone"></i>
              </button>
              <button class="btn btn-sm danger" @click="remove(ev)">
                <i class="fa-duotone fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- booking history -->
      <section class="card list-section">
        <div class="list-head">
          <h2 class="section-title">{{ t("booking_history") }}</h2>
          <div class="list-head-tools">
          <div class="status-tabs" role="tablist">
            <button
              v-for="tab in statusTabs"
              :key="tab.key"
              type="button"
              role="tab"
              class="status-tab"
              :class="[tab.key, { active: bookingFilter === tab.key }]"
              :aria-selected="bookingFilter === tab.key"
              @click="bookingFilter = tab.key"
            >
              {{ t(tab.key) }}
              <span class="status-tab-count">{{ tab.count }}</span>
            </button>
          </div>
          <button
            type="button"
            class="btn btn-sm export-btn"
            :disabled="exportingExcel || !filteredBookings.length"
            :title="t('export_excel')"
            @click="exportBookingsXlsx"
          >
            <i class="fa-duotone fa-solid fa-file-excel"></i>
            <span>{{ exportingExcel ? t("exporting_excel") : t("export_excel") }}</span>
          </button>
          </div>
        </div>
        <div v-if="!filteredBookings.length" class="state empty">
          {{ bookings.length ? t("empty_filter", { status: t(bookingFilter) }) : t("empty_history") }}
        </div>
        <div v-else class="booking-rows">
          <div
            v-for="b in filteredBookings"
            :key="b.id"
            class="booking-row"
            role="button"
            tabindex="0"
            @click="openBooking(b)"
          >
            <div class="br-info">
              <span class="br-name">{{ b.fields.CustomerName }}</span>
              <span v-if="b.fields._showDate || b.fields._startTime" class="br-showtime">
                <i class="fa-duotone fa-solid fa-calendar-day"></i>
                {{ b.fields._showDate }}{{ b.fields._startTime ? " · " + b.fields._startTime : "" }}
              </span>
              <span class="br-meta">
                {{ b.fields._event }} · {{ Number(b.fields.Total) || 0 }} ฿
              </span>
              <span v-if="b.fields.CreatedAt" class="br-created">
                <i class="fa-duotone fa-solid fa-clock"></i>
                {{ formatCreatedAt(b.fields.CreatedAt) }}
              </span>
              <span v-if="b.fields.PaidAt" class="br-paid">
                <i class="fa-duotone fa-solid fa-calendar-clock"></i>
                {{ formatPaidAt(b.fields.PaidAt) }}
              </span>
              <span v-if="b.fields.Slip" class="br-slip" :title="t('slip_view')">
                <i class="fa-duotone fa-solid fa-file-invoice"></i>
              </span>
            </div>
            <span class="pill" :class="statusPill(b.fields.Status)">
              {{ t(statusKeyOf(b.fields.Status)) }}
            </span>
            <i class="fa-solid fa-chevron-right br-chev" aria-hidden="true"></i>
          </div>
        </div>
      </section>
    </template>

    <!-- per-event seat view: the real customer map with live booking state.
         Tap any occupied seat to open that booking; free seats just report. -->
    <div v-if="seatViewEvent" class="modal-backdrop" @click.self="closeSeatView">
      <div class="modal seat-view-modal">
        <button class="modal-close" aria-label="close" @click="closeSeatView">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="modal-head sv-head">
          <div class="sv-head-info">
            <span class="modal-title">{{ seatViewEvent.fields.Title }}</span>
            <span class="sv-sub">
              {{ String(seatViewEvent.fields.ShowDate || "").slice(0, 10) }}
              <template v-if="seatViewEvent.fields.StartTime">
                · {{ seatViewEvent.fields.StartTime }}
              </template>
            </span>
          </div>
          <button
            class="btn btn-sm"
            :disabled="seatViewLoading"
            @click="refreshSeatView"
          >
            <i
              class="fa-duotone fa-solid"
              :class="seatViewLoading ? 'fa-spinner fa-spin' : 'fa-rotate'"
            ></i>
            {{ t("refresh") }}
          </button>
        </div>
        <div class="sv-stats">
          <span class="sv-stat sv-free">
            <i class="fa-solid fa-seat"></i> {{ t("seat_free") }} {{ seatViewStats.free }}
          </span>
          <span class="sv-stat sv-pending">
            <i class="fa-solid fa-clock"></i> {{ t("seat_pending") }} {{ seatViewStats.pending }}
          </span>
          <span class="sv-stat sv-confirmed">
            <i class="fa-solid fa-seat"></i> {{ t("seat_confirmed") }} {{ seatViewStats.confirmed }}
          </span>
          <span v-if="seatViewStats.reserved" class="sv-stat">
            <i class="fa-solid fa-lock"></i> {{ t("seat_reserved") }} {{ seatViewStats.reserved }}
          </span>
        </div>
        <div class="sv-grid">
          <SeatGrid
            :total-rows="totalRowsOf(seatViewEvent)"
            :max-column="Number(seatViewEvent.fields.MaxColumn) || 26"
            :front-rows="frontRowsOf(seatViewEvent)"
            :occupied="seatViewOccupied"
            :seat-states="seatViewStates"
            :row-colors="seatViewRowColors"
            :reserved-rows="seatViewReserved"
            :locked-seats="seatViewLocked"
            :bundle-seats="seatViewBundles"
            admin-mode
            @select="onSeatViewSelect"
          />
        </div>
        <p class="hint sv-hint">{{ t("seat_view_hint") }}</p>
      </div>
    </div>

    <!-- booking detail modal (tap a row to open) -->
    <div
      v-if="activeBooking"
      class="modal-backdrop"
      @click.self="closeBooking"
    >
      <div class="modal">
        <button class="modal-close" aria-label="close" @click="closeBooking">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="modal-head">
          <span class="modal-title">{{ activeBooking.fields.CustomerName }}</span>
          <span class="pill" :class="statusPill(activeBooking.fields.Status)">
            {{ t(statusKeyOf(activeBooking.fields.Status)) }}
          </span>
        </div>
        <div class="modal-body">
          <div class="md-row">
            <span>{{ t("booking_code") }}</span>
            <b>{{ activeBooking.fields.BookingCode }}</b>
          </div>
          <div class="md-row md-row-ticket">
            <span>
              <i class="fa-duotone fa-solid fa-link"></i>
              {{ t("ticket_link") }}
            </span>
            <span class="ticket-link-actions">
              <button
                class="slip-view-btn"
                type="button"
                @click="copyTicketLink(activeBooking)"
              >
                <i
                  :class="
                    ticketCopied
                      ? 'fa-solid fa-check'
                      : 'fa-duotone fa-solid fa-copy'
                  "
                ></i>
                {{ ticketCopied ? t("copied") : t("copy_link") }}
              </button>
              <a
                class="slip-view-btn"
                :href="ticketUrlOf(activeBooking)"
                target="_blank"
                rel="noopener"
              >
                <i class="fa-solid fa-up-right-from-square"></i>
                {{ t("ticket_open") }}
              </a>
            </span>
          </div>
          <div class="md-row">
            <span>{{ t("event_name") }}</span>
            <b>{{ activeBooking.fields._event }}</b>
          </div>
          <div v-if="activeBooking.fields._showDate || activeBooking.fields._startTime" class="md-row">
            <span>{{ t("show_time") }}</span>
            <b>
              {{ activeBooking.fields._showDate }}{{ activeBooking.fields._startTime ? " · " + activeBooking.fields._startTime : "" }}
            </b>
          </div>
          <div class="md-row">
            <span>{{ t("your_seats") }}</span>
            <b>{{ seatsOf(activeBooking) }}</b>
          </div>
          <div class="md-row">
            <span>{{ t("amount_due") }}</span>
            <b>{{ Number(activeBooking.fields.Total) || 0 }} ฿</b>
          </div>
          <div v-if="activeBooking.fields.CreatedAt" class="md-row">
            <span>{{ t("reserved_at") }}</span>
            <b>{{ formatCreatedAt(activeBooking.fields.CreatedAt) }}</b>
          </div>
          <div v-if="activeBooking.fields.PaidAt" class="md-row md-row-paid">
            <span>
              <i class="fa-duotone fa-solid fa-calendar-clock"></i>
              {{ t("paid_at") }}
            </span>
            <b>{{ formatPaidAt(activeBooking.fields.PaidAt) }}</b>
          </div>
          <div v-if="activeBooking.fields.Slip" class="md-row md-row-slip">
            <span>
              <i class="fa-duotone fa-solid fa-file-invoice"></i>
              {{ t("slip_label") }}
            </span>
            <button class="slip-view-btn" type="button" @click="openSlipViewer">
              <i class="fa-solid fa-up-right-from-square"></i>
              {{ t("slip_view") }}
            </button>
          </div>
          <div v-if="activeBooking.fields.Phone" class="md-row">
            <span>{{ t("phone") }}</span>
            <b>{{ formatPhone(activeBooking.fields.Phone) || activeBooking.fields.Phone }}</b>
          </div>
          <div v-if="activeBooking.fields.Notes" class="md-row">
            <span>{{ t("notes") }}</span>
            <b>{{ activeBooking.fields.Notes }}</b>
          </div>
          <div v-if="isPending(activeBooking.fields.Status)" class="finance-log">
            <label class="finance-log-label">
              <i class="fa-duotone fa-solid fa-calendar-clock"></i>
              {{ t("paid_at") }}
            </label>
            <input
              type="datetime-local"
              class="finance-log-input"
              :value="bookPaidAt"
              @input="bookPaidAt = $event.target.value"
            />
            <label class="finance-log-label" for="admin-slip-file">
              <i class="fa-duotone fa-solid fa-file-invoice"></i>
              {{ t("slip_label") }}
            </label>
            <div v-if="!bookSlipUrl" class="admin-slip-drop">
              <label
                class="admin-slip-picker"
                :class="{ uploading: bookSlipUploading }"
                for="admin-slip-file"
              >
                <i
                  :class="
                    bookSlipUploading
                      ? 'fa-solid fa-spinner fa-spin'
                      : 'fa-duotone fa-solid fa-camera'
                  "
                ></i>
                <span>{{ bookSlipUploading ? t("saving") : t("slip_pick") }}</span>
              </label>
            </div>
            <div v-else class="admin-slip-preview">
              <img :src="bookSlipUrl" :alt="t('slip_label')" @click="slipViewerUrl = bookSlipUrl" />
              <button class="admin-slip-remove" type="button" @click="clearAdminSlip">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
            <input
              id="admin-slip-file"
              ref="adminSlipInput"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              hidden
              @change="onAdminSlipFile"
            />
            <label class="finance-log-label">
              <i class="fa-duotone fa-solid fa-pen"></i>
              {{ t("notes") }}
            </label>
            <textarea
              class="finance-log-notes"
              rows="2"
              :value="bookNotes"
              @input="bookNotes = $event.target.value"
            ></textarea>
            <button
              class="btn"
              :disabled="busyId === activeBooking.id"
              @click="logPayment(activeBooking)"
            >
              <i class="fa-duotone fa-solid fa-floppy-disk"></i>
              {{ t("log_payment") }}
            </button>
          </div>
        </div>
        <div v-if="isPending(activeBooking.fields.Status)" class="modal-actions">
          <button
            class="btn ok"
            :disabled="busyId === activeBooking.id"
            @click="confirmBooking(activeBooking)"
          >
            <i class="fa-duotone fa-solid fa-check"></i>
            {{ t("confirm_payment") }}
          </button>
          <button
            class="btn danger"
            :disabled="busyId === activeBooking.id"
            @click="cancelBooking(activeBooking)"
          >
            <i class="fa-duotone fa-solid fa-xmark"></i>
            {{ t("cancel_booking") }}
          </button>
        </div>
        <!-- confirmed bookings: admin can still cancel (releases the seats) -->
        <div v-else-if="isConfirmed(activeBooking.fields.Status)" class="modal-actions">
          <button
            class="btn danger"
            :disabled="busyId === activeBooking.id"
            @click="cancelBooking(activeBooking)"
          >
            <i class="fa-duotone fa-solid fa-xmark"></i>
            {{ t("cancel_confirmed") }}
          </button>
        </div>
      </div>
    </div>

    <!-- slip lightbox (over the booking modal) -->
    <div
      v-if="slipViewerUrl"
      class="slip-viewer-backdrop"
      @click.self="slipViewerUrl = ''"
    >
      <img :src="slipViewerUrl" :alt="t('slip_label')" />
      <button class="slip-viewer-close" type="button" aria-label="close" @click="slipViewerUrl = ''">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>

    <!-- global feedback toast (outside the modal backdrop, which is
         v-if=activeBooking and would otherwise hide it) -->
    <div v-if="toast" class="toast" :class="toast.kind">
      <i class="fa-solid" :class="toast.kind === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'"></i>
      {{ toast.msg }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick } from "vue";
import { useI18n } from "../i18n.js";
import { isUnlocked, tryUnlockPin } from "../api/adminAuth.js";
import {
  listAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../api/events.js";
import {
  listBookingsForEvent,
  setBookingStatus,
  updateBookingFields,
  snapshotOfBookings,
  formatPaidAt,
  formatCreatedAt,
  formatPhone,
} from "../api/bookings.js";
import {
  formatPriceRange,
  rowColorMap,
  reservedRowMap,
  lockedSaleSeats,
  parseBundles,
} from "../price.js";
import { rowLabel, rowLabelToIndex, totalRowsOf, frontRowsOf, seatCapacity, widthForRowIndex } from "../layout.js";
import { sanitizeRichText } from "../richText.js";
import { fileToImage, encodeToDataUrl } from "../images.js";
import SeatGrid from "../components/SeatGrid.vue";
const { t } = useI18n();

const unlocked = ref(isUnlocked());
const pin = ref("");
const pinError = ref(false);
const events = ref([]);
const bookings = ref([]);
const activeBooking = ref(null);
const slipViewerUrl = ref("");
const editingId = ref(null);
const saving = ref(false);
const busyId = ref(null);
// Finance payment logging (pending bookings): transfer date + slip + notes captured
// when finance confirms over the phone.
const bookPaidAt = ref("");
const bookNotes = ref("");
const bookSlipUrl = ref("");
const bookSlipUploading = ref(false);
const adminSlipInput = ref(null);
const ticketCopied = ref(false);

/** Public ticket URL (same origin as the customer-facing app). */
function ticketUrlOf(b) {
  const code = String(b?.fields?.BookingCode || "").trim();
  return `${window.location.origin}/confirmation/${encodeURIComponent(code)}`;
}

async function copyTicketLink(b) {
  const url = ticketUrlOf(b);
  if (!String(b?.fields?.BookingCode || "").trim()) return;
  try {
    await navigator.clipboard?.writeText(url);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      /* ignore */
    }
    ta.remove();
  }
  ticketCopied.value = true;
  setTimeout(() => (ticketCopied.value = false), 2000);
}

async function onAdminSlipFile(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  if (!/^image\//.test(file.type)) {
    showToast(t("slip_unsupported", { file: file.name }), "error");
    return;
  }
  bookSlipUploading.value = true;
  try {
    const img = await fileToImage(file);
    const url = encodeToDataUrl(img);
    if (url) {
      bookSlipUrl.value = url;
    } else {
      showToast(t("slip_too_large", { file: file.name }), "error");
    }
  } catch {
    showToast(t("slip_read_error", { file: file.name }), "error");
  } finally {
    bookSlipUploading.value = false;
  }
}

function clearAdminSlip() {
  bookSlipUrl.value = "";
  if (adminSlipInput.value) adminSlipInput.value.value = "";
}

// ── Toast (visible feedback; save/poster errors were silently swallowed
// before — console.error only). ────────────────────────────────────────────
const toast = ref(null);
let toastTimer = null;
function showToast(msg, kind = "ok", ms = 3500) {
  toast.value = { msg, kind };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = null), ms);
}

// ── Description rich-text editor (contenteditable) ─────────────────────────
// Stores sanitized HTML in events.Description (see src/richText.js).
const TEXT_COLORS = [
  "#1f2937", "#b91c1c", "#c2410c", "#a16207",
  "#15803d", "#1d4ed8", "#6d28d9", "#be185d",
];
const paintText = ref("#b91c1c");
const descEditor = ref(null);
function onDescInput() {
  form.Description = descEditor.value?.innerHTML ?? "";
}
function fmt(command) {
  descEditor.value?.focus();
  document.execCommand(command, false, null);
  onDescInput();
}
function fmtHeading(tag) {
  descEditor.value?.focus();
  document.execCommand("formatBlock", false, tag);
  onDescInput();
}
function fmtColor(color) {
  descEditor.value?.focus();
  document.execCommand("styleWithCSS", false, true);
  document.execCommand("foreColor", false, color);
  onDescInput();
}
function paintDescription() {
  if (!descEditor.value) return;
  descEditor.value.innerHTML = sanitizeRichText(form.Description) || "";
}

const emptyForm = () => ({
  Title: "",
  Venue: "",
  Poster: "",
  Description: "",
  ShowDate: "",
  StartTime: "",
  SaleStarts: "",
  Price: 0,
  TotalRows: 16,
  MaxColumn: 26,
  MaxSeats: 8,
  IsActive: true,
  Zones: [],
  FinanceInstructions: "",
  // Per-seat rules (see price.js): SeatOverrides = {seat:{Price,SaleStarts}},
  // Bundles = [{Seats:[..],Price}].
  Overrides: {},
  Bundles: [],
  FrontCount: 0,
  FrontWidth: 10,
});
const form = reactive(emptyForm());

// ── Seat-rules paint editor ───────────────────────────────────────────
// A mode switch under the live preview. In a paint mode every seat in the
// preview is tappable and a click applies the current paint value.
//   price  — apply PaintPrice to the clicked seat (override its zone price)
//   sale   — apply PaintSale (datetime) to the clicked seat (staggered release)
//   bundle — toggle seats into a draft bundle set, then "make bundle"
//   erase  — remove override / bundle membership from the clicked seat
const paintMode = ref("off"); // off|price|sale|bundle|color|erase
const paintPrice = ref(0);
const paintSale = ref("");
const paintColor = ref("#ff8a65");
const bundleDraft = ref([]);
const bundlePrice = ref(0);

function setPaintMode(m) {
  paintMode.value = paintMode.value === m ? "off" : m;
  if (paintMode.value !== "bundle") bundleDraft.value = [];
}
function bundleIndexOf(seat) {
  return form.Bundles.findIndex((b) => b.Seats.includes(seat));
}
function onPaintSeat(seat) {
  const mode = paintMode.value;
  if (mode === "price") {
    const p = Number(paintPrice.value) || 0;
    if (p > 0) {
      form.Overrides[seat] = { ...(form.Overrides[seat] || {}), Price: p };
    }
    return;
  }
  if (mode === "sale") {
    const s = String(paintSale.value || "");
    if (s) {
      form.Overrides[seat] = { ...(form.Overrides[seat] || {}), SaleStarts: s };
    }
    return;
  }
  if (mode === "color") {
    const c = String(paintColor.value || "");
    if (c) {
      form.Overrides[seat] = { ...(form.Overrides[seat] || {}), Color: c };
    }
    return;
  }
  if (mode === "bundle") {
    const i = bundleDraft.value.indexOf(seat);
    if (i >= 0) bundleDraft.value.splice(i, 1);
    else if (bundleDraft.value.length < 8) bundleDraft.value.push(seat);
    return;
  }
  if (mode === "erase") {
    delete form.Overrides[seat];
    const bi = bundleIndexOf(seat);
    if (bi >= 0) {
      form.Bundles[bi].Seats = form.Bundles[bi].Seats.filter((s) => s !== seat);
      if (form.Bundles[bi].Seats.length < 2) form.Bundles.splice(bi, 1);
    }
  }
}
function saveBundleDraft() {
  const price = Number(bundlePrice.value) || 0;
  if (bundleDraft.value.length < 2 || price <= 0) return;
  // a seat belongs to at most one bundle — drop it from any existing one
  const taken = new Set(bundleDraft.value);
  form.Bundles = form.Bundles
    .map((b) => ({ ...b, Seats: b.Seats.filter((s) => !taken.has(s)) }))
    .filter((b) => b.Seats.length >= 2);
  form.Bundles.push({ Seats: [...bundleDraft.value], Price: price });
  bundleDraft.value = [];
  bundlePrice.value = 0;
}
function removeBundle(i) {
  form.Bundles.splice(i, 1);
}
const overrideList = computed(() =>
  Object.entries(form.Overrides).map(([seat, o]) => ({ seat, ...o }))
);
// Preview highlight for the bundle draft (SeatGrid `selected` prop).
const previewSelected = computed(() =>
  paintMode.value === "bundle" ? bundleDraft.value : []
);

// The Poster column is NocoDB LongText (100000 chars max). A poster is stored
// as a base64 data URL, so the *string length* — not the JPEG byte count —
// must stay under that cap. Detailed photos at 600x800 q0.82 blow past it
// (~126k chars → "Value length ... exceeding allowed limit ... LongText"),
// so we compress adaptively: step JPEG quality down, then drop width, until
// the encoded string fits. Renders fast on the home page.
const POSTER_MAX_LEN = 95000; // base64 chars — margin under the 100000 cap
const POSTER_QUALITY_LADDER = [0.82, 0.72, 0.62, 0.52, 0.42, 0.34, 0.28];
const POSTER_WIDTH_LADDER = [600, 520, 440, 360, 300];

// Center-crop an image to 3:4 portrait; returns the source crop rect.
function posterCropRect(img) {
  const targetRatio = 3 / 4;
  const srcRatio = img.width / img.height;
  let sw = img.width;
  let sh = img.height;
  let sx = 0;
  let sy = 0;
  if (srcRatio > targetRatio) {
    sw = Math.round(img.height * targetRatio);
    sx = Math.round((img.width - sw) / 2);
  } else if (srcRatio < targetRatio) {
    sh = Math.round(img.width / targetRatio);
    sy = Math.round((img.height - sh) / 2);
  }
  return { sx, sy, sw, sh };
}

// Encode a cropped image as a JPEG data URL guaranteed to be <= POSTER_MAX_LEN
// chars, or null if even the smallest/lowest-quality pass is too big.
function encodePoster(img) {
  const c = posterCropRect(img);
  for (const maxW of POSTER_WIDTH_LADDER) {
    const outW = Math.min(maxW, c.sw);
    const outH = Math.round((outW * 4) / 3);
    if (!outW || !outH) continue;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, 0, 0, outW, outH);
    for (const q of POSTER_QUALITY_LADDER) {
      const url = canvas.toDataURL("image/jpeg", q);
      if (url.length <= POSTER_MAX_LEN) return url;
    }
  }
  return null;
}

// Re-compress an already-stored data URL that's over the LongText cap
// (e.g. a record saved before adaptive compression existed, or a data URL
// pasted into the URL field). Plain external URLs pass through untouched;
// a data URL that can't be decoded is returned as-is so the NocoDB error
// surfaces instead of silently losing the field.
async function fitPosterToLimit(value) {
  if (!value || !value.startsWith("data:")) return value || null;
  if (value.length <= POSTER_MAX_LEN) return value;
  const img = new Image();
  const decoded = await new Promise((resolve) => {
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = value;
  });
  if (!decoded) return value;
  const url = encodePoster(img);
  return url || value;
}

function onPosterFile(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  const reader = new FileReader();
  reader.onerror = () => {
    showToast(t("poster_read_error", { file: file.name }), "error");
  };
  reader.onload = () => {
    const img = new Image();
    img.onerror = () => {
      showToast(t("poster_unsupported", { file: file.name }), "error", 6000);
    };
    img.onload = () => {
      try {
        const url = encodePoster(img);
        if (url) {
          form.Poster = url;
          showToast(t("poster_uploaded"));
        } else {
          console.error("poster too large after compression", file.name);
          showToast(t("poster_too_large", { file: file.name }), "error", 6000);
        }
      } catch (err) {
        console.error("poster crop failed", err);
        showToast(t("poster_unsupported", { file: file.name }), "error", 6000);
      }
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
// Row labels for the current TotalRows (A, B, ... Z, AA, AB ...). Drives the
// MaxRow + zone selectors. Recomputed when TotalRows changes.
const rowOptions = computed(() => {
  const n = Math.max(1, Math.min(100, Math.floor(Number(form.TotalRows) || 1)));
  return Array.from({ length: n }, (_, i) => rowLabel(i + 1));
});

function addZone(locked = false) {
  const first = rowOptions.value[0] || "A";
  form.Zones.push({
    RowFrom: first,
    RowTo: first,
    Price: 0,
    Color: "",
    SaleStarts: "",
    ReservedFor: locked ? t("zone_staff") : "",
    FinanceCall: false,
  });
}
function removeZone(i) {
  form.Zones.splice(i, 1);
}
// Front rows must fit inside TotalRows (the front rows ARE the first rows).
const frontOverflow = computed(() => {
  const fc = Math.max(0, Math.floor(Number(form.FrontCount) || 0));
  const tr = Math.max(0, Math.floor(Number(form.TotalRows) || 0));
  return tr > 0 && fc > tr;
});
// Rows (0..totalRows-1) not covered by any zone -> they fall back to the base
// Price. Index-based so rows beyond Z (AA, AB...) are handled. Rows inside a
// RESERVED zone are treated as covered (they are not purchasable at all).
const uncoveredRows = computed(() => {
  const n = Math.max(0, Math.floor(Number(form.TotalRows) || 0));
  const covered = new Set();
  for (const z of form.Zones) {
    const a = rowLabelToIndex(String(z.RowFrom || "A").toUpperCase()) - 1;
    const b = rowLabelToIndex(String(z.RowTo || z.RowFrom || "A").toUpperCase()) - 1;
    if (a < 0) continue;
    const hi = b < a ? a : b;
    for (let i = a; i <= hi; i++) covered.add(i);
  }
  const missing = [];
  for (let i = 0; i < n; i++) if (!covered.has(i)) missing.push(rowLabel(i + 1));
  return missing.length ? missing.join(", ") : "";
});
// Live preview: synthesize an event shape from the current form so the same
// price/seat-map modules render exactly what the customer will see.
const previewEvent = computed(() => ({
  id: "preview",
  fields: {
    Title: form.Title,
    Price: Number(form.Price) || 0,
    TotalRows: Math.max(1, Math.floor(Number(form.TotalRows) || 16)),
    MaxColumn: Number(form.MaxColumn) || 26,
    FrontRows: previewFrontRows.value.length
      ? JSON.stringify(previewFrontRows.value)
      : null,
    SeatOverrides: serializeOverrides(),
    Bundles: serializeBundles(),
    Zones: form.Zones.length
      ? JSON.stringify(
          form.Zones
            .filter((z) => z.RowFrom && (Number(z.Price) > 0 || String(z.ReservedFor || "").trim()))
            .map((z) => ({
              RowFrom: z.RowFrom,
              RowTo: z.RowTo || z.RowFrom,
              Price: Number(z.Price) || 0,
              ...(String(z.Color || "").trim() ? { Color: String(z.Color).trim() } : {}),
              ...(String(z.SaleStarts || "").trim() ? { SaleStarts: String(z.SaleStarts).trim() } : {}),
              ...(String(z.ReservedFor || "").trim()
                ? { ReservedFor: String(z.ReservedFor).trim() }
                : {}),
              ...(z.FinanceCall && !String(z.ReservedFor || "").trim()
                ? { FinanceCall: true }
                : {}),
            }))
        )
      : null,
  },
}));
// SeatGrid props derived from the preview event (seat-rule paint modes).
const previewRowColors = computed(() => rowColorMap(previewEvent.value));
const previewReserved = computed(() => reservedRowMap(previewEvent.value));
const previewLocked = computed(() => lockedSaleSeats(previewEvent.value, Date.now()));
const previewBundles = computed(() => {
  const map = {};
  parseBundles(previewEvent.value).forEach((b) => {
    b.seats.forEach((s, j) => {
      if (!(s in map)) map[s] = { seats: b.seats, price: b.price, anchor: j === 0 };
    });
  });
  return map;
});
function onPreviewSelect(payload) {
  // adminMode emits a raw seat label string
  if (typeof payload === "string") onPaintSeat(payload);
}
const previewFrontRows = computed(() => {
  const fc = Math.max(0, Math.floor(Number(form.FrontCount) || 0));
  const fw = Math.max(1, Math.min(52, Math.floor(Number(form.FrontWidth) || 10)));
  return fc ? Array(Math.min(fc, Math.max(1, Math.floor(Number(form.TotalRows) || fc)))).fill(fw) : [];
});

// pending/confirmed are the real flow; reserved/paid are legacy (pre-bank
// transfer). confirmed + paid read as confirmed; reserved reads as pending.
const statusKeyOf = (s) => {
  const k = String(s || "").toLowerCase();
  if (k === "confirmed" || k === "paid") return "confirmed";
  if (k === "cancelled") return "cancelled";
  return "pending"; // pending + legacy reserved
};

// ── Booking-history status filter ─────────────────────────────────────────
// Tabs are the three buckets the pills already use (statusKeyOf), so a
// booking can never be filed somewhere the list can't show it. Default is
// pending — that's the queue finance actually works through.
const bookingFilter = ref("pending");
const statusTabs = computed(() => {
  const counts = { pending: 0, confirmed: 0, cancelled: 0 };
  for (const b of bookings.value) counts[statusKeyOf(b.fields.Status)]++;
  return [
    { key: "pending", count: counts.pending },
    { key: "confirmed", count: counts.confirmed },
    { key: "cancelled", count: counts.cancelled },
  ];
});
const filteredBookings = computed(() =>
  bookings.value.filter((b) => statusKeyOf(b.fields.Status) === bookingFilter.value)
);

// Excel export of the CURRENT tab. The xlsx library is code-split so only an
// admin who clicks the button ever downloads it.
const exportingExcel = ref(false);
async function exportBookingsXlsx() {
  if (exportingExcel.value || !filteredBookings.value.length) return;
  exportingExcel.value = true;
  try {
    const { exportBookings } = await import("../exportBookings.js");
    const d = new Date();
    const stamp = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
    exportBookings(filteredBookings.value, {
      sheetName: bookingFilter.value,
      filename: `md-events-bookings-${bookingFilter.value}-${stamp}.xlsx`,
    });
  } catch (e) {
    console.error("export failed", e);
  } finally {
    exportingExcel.value = false;
  }
}
const statusPill = (s) => {
  const k = String(s || "").toLowerCase();
  if (k === "confirmed" || k === "paid") return "on";
  if (k === "cancelled") return "off";
  return "mid"; // pending + legacy reserved
};
const isPending = (s) => String(s || "").toLowerCase() === "pending";
const isConfirmed = (s) =>
  ["confirmed", "paid"].includes(String(s || "").toLowerCase());

function openBooking(b) {
  activeBooking.value = b;
  slipViewerUrl.value = "";
  bookPaidAt.value = String(b.fields.PaidAt || "").slice(0, 16);
  bookNotes.value = String(b.fields.Notes || "");
  bookSlipUrl.value = String(b.fields.Slip || "");
}

function closeBooking() {
  activeBooking.value = null;
  slipViewerUrl.value = "";
}

function openSlipViewer() {
  const slip = activeBooking.value?.fields?.Slip;
  if (typeof slip === "string" && slip.startsWith("data:")) {
    slipViewerUrl.value = slip;
  } else if (slip) {
    // External URL fallback (a Slip saved as an image URL, not a data URL).
    window.open(slip, "_blank", "noopener");
  }
}

async function logPayment(b) {
  busyId.value = b.id;
  try {
    const fields = {};
    const paid = String(bookPaidAt.value || "").trim();
    if (paid) fields.PaidAt = paid;
    fields.Notes = bookNotes.value.trim() || null;
    fields.Slip = bookSlipUrl.value || null;
    await updateBookingFields(b.id, fields);
    b.fields.PaidAt = paid || b.fields.PaidAt;
    b.fields.Notes = fields.Notes;
    b.fields.Slip = fields.Slip;
    showToast(t("log_payment_saved"));
  } catch (e) {
    console.error(e);
    showToast(t("save_failed"), "error");
  } finally {
    busyId.value = null;
  }
}

async function confirmBooking(b) {
  busyId.value = b.id;
  try {
    const fields = { Status: "confirmed" };
    const paid = String(bookPaidAt.value || "").trim();
    if (paid) fields.PaidAt = paid;
    if (bookNotes.value !== undefined) {
      fields.Notes = bookNotes.value.trim() || null;
    }
    if (bookSlipUrl.value !== undefined) {
      fields.Slip = bookSlipUrl.value || null;
    }
    await updateBookingFields(b.id, fields);
    b.fields.Status = "confirmed";
    if (paid) b.fields.PaidAt = paid;
    if (bookNotes.value !== undefined) b.fields.Notes = fields.Notes;
    if (bookSlipUrl.value !== undefined) b.fields.Slip = fields.Slip;
    if (seatViewEvent.value?.id === b.fields._eventId) refreshSeatView();
  } catch (e) {
    console.error(e);
    showToast(t("save_failed"), "error");
  } finally {
    busyId.value = null;
  }
}

async function cancelBooking(b) {
  if (!confirm(t("confirm_cancel_booking"))) return;
  busyId.value = b.id;
  try {
    await setBookingStatus(b.id, "cancelled");
    b.fields.Status = "cancelled";
    if (seatViewEvent.value?.id === b.fields._eventId) refreshSeatView();
  } catch (e) {
    console.error(e);
  } finally {
    busyId.value = null;
  }
}
function seatsOf(b) {
  let arr = b.fields.Seats;
  if (typeof arr === "string") {
    try {
      arr = JSON.parse(arr);
    } catch {
      arr = [];
    }
  }
  return (Array.isArray(arr) ? arr : []).slice(0, 6).join(", ") + (Array.isArray(arr) && arr.length > 6 ? "…" : "");
}

function normalizeDate(d) {
  // NocoDB stores dates; for input[type=date] we want YYYY-MM-DD.
  return String(d || "").slice(0, 10);
}

async function load() {
  try {
    events.value = await listAllEvents();
  } catch (e) {
    console.error(e);
  }
}

// ── Per-event seat view (admin) ─────────────────────────────────────────────
// Renders the real customer SeatGrid for one event with live booking state,
// and taps any occupied seat through to its booking modal. Read-only: nothing
// here writes to NocoDB.
const seatViewEvent = ref(null);
const seatViewOccupied = ref([]);
const seatViewStates = ref({});
const seatViewLoading = ref(false);

function seatArrayOf(b) {
  let arr = b?.fields?.Seats;
  if (typeof arr === "string") {
    try {
      arr = JSON.parse(arr);
    } catch {
      arr = [];
    }
  }
  return (Array.isArray(arr) ? arr : []).map((s) => String(s).toUpperCase());
}

async function openSeatView(ev) {
  seatViewEvent.value = ev;
  seatViewOccupied.value = [];
  seatViewStates.value = {};
  await refreshSeatView();
}

function closeSeatView() {
  seatViewEvent.value = null;
  seatViewOccupied.value = [];
  seatViewStates.value = {};
}

async function refreshSeatView() {
  const ev = seatViewEvent.value;
  if (!ev?.id) return;
  seatViewLoading.value = true;
  try {
    const recs = await listBookingsForEvent(ev.id);
    for (const r of recs) {
      r.fields._event = ev.fields.Title;
      r.fields._eventId = ev.id;
      r.fields._showDate = String(ev.fields.ShowDate || "").slice(0, 10);
      r.fields._startTime = String(ev.fields.StartTime || "").trim();
    }
    // keep the global booking list in sync for this event (one source of truth)
    bookings.value = bookings.value
      .filter((b) => b.fields._eventId !== ev.id)
      .concat(recs);
    const snap = snapshotOfBookings(recs);
    seatViewOccupied.value = snap.occupied;
    seatViewStates.value = snap.seatStates;
  } catch (e) {
    console.error(e);
    showToast(t("save_failed"), "error");
  } finally {
    seatViewLoading.value = false;
  }
}

const seatViewRowColors = computed(() =>
  seatViewEvent.value ? rowColorMap(seatViewEvent.value) : {}
);
const seatViewReserved = computed(() =>
  seatViewEvent.value ? reservedRowMap(seatViewEvent.value) : {}
);
const seatViewLocked = computed(() =>
  seatViewEvent.value ? lockedSaleSeats(seatViewEvent.value, Date.now()) : {}
);
const seatViewBundles = computed(() => {
  const map = {};
  if (!seatViewEvent.value) return map;
  parseBundles(seatViewEvent.value).forEach((b) => {
    b.seats.forEach((s, j) => {
      if (!(s in map)) map[s] = { seats: b.seats, price: b.price, anchor: j === 0 };
    });
  });
  return map;
});
// Live hall occupancy: free / pending / confirmed / locked-off rows.
const seatViewStats = computed(() => {
  const ev = seatViewEvent.value;
  if (!ev) return { free: 0, pending: 0, confirmed: 0, reserved: 0 };
  const cap = seatCapacity(ev);
  const reserved = Math.max(0, cap - sellableCapacity(ev));
  let pending = 0;
  let confirmed = 0;
  for (const st of Object.values(seatViewStates.value)) {
    if (st === "pending") pending++;
    else if (st === "confirmed") confirmed++;
  }
  const taken = new Set(seatViewOccupied.value.map((s) => String(s).toUpperCase()));
  return {
    free: Math.max(0, cap - reserved - taken.size),
    pending,
    confirmed,
    reserved,
  };
});

// Booking occupying `label` for the event currently in the seat view.
function seatViewBooking(label) {
  const ev = seatViewEvent.value;
  if (!ev) return null;
  const key = String(label).toUpperCase();
  for (const b of bookings.value) {
    if (b.fields._eventId !== ev.id) continue;
    if (String(b.fields.Status || "").toLowerCase() === "cancelled") continue;
    if (seatArrayOf(b).includes(key)) return b;
  }
  return null;
}

function onSeatViewSelect(payload) {
  // SeatGrid in adminMode emits the raw seat label string.
  const label = typeof payload === "string" ? payload : payload?.seats?.[0];
  if (!label) return;
  const booking = seatViewBooking(label);
  if (booking) {
    openBooking(booking);
    return;
  }
  // Nobody owns it — say WHY it can't be sold, instead of a plain "free".
  const rz = seatViewReserved.value[String(label).replace(/\d+$/, "")];
  if (rz) {
    const who = String(rz.reserved || "").replace(/[.\s]/g, "")
      ? rz.reserved
      : t("seat_reserved");
    showToast(`${t("reserved_for")}: ${who}`, "ok", 2500);
    return;
  }
  const locked = seatViewLocked.value[label];
  if (locked) {
    showToast(`${t("sale_starts_short")} ${String(locked).replace("T", " ")}`, "ok", 2500);
    return;
  }
  showToast(t("seat_view_free", { seat: label }), "ok", 2000);
}

async function loadBookings() {
  bookings.value = [];
  for (const ev of events.value) {
    try {
      const recs = await listBookingsForEvent(ev.id);
      for (const r of recs) {
        r.fields._event = ev.fields.Title;
        r.fields._eventId = ev.id;
        r.fields._showDate = String(ev.fields.ShowDate || "").slice(0, 10);
        r.fields._startTime = String(ev.fields.StartTime || "").trim();
      }
      bookings.value.push(...recs);
    } catch {}
  }
}

// Per-event sold-seat counts (non-cancelled bookings) + sellable capacity
// (all seats minus reserved/locked rows, which can never be sold) — drives the
// "sold X / Y" fill pill on each event row so multi-showtime days can be
// eyeballed at a glance without opening each event.
const soldByEvent = computed(() => {
  const map = {};
  for (const b of bookings.value) {
    const id = b.fields._eventId;
    if (id == null) continue;
    const status = String(b.fields.Status || "").toLowerCase();
    if (status === "cancelled") continue;
    let n = Number(b.fields.SeatCount) || 0;
    if (!n) {
      try { n = (JSON.parse(b.fields.Seats) || []).length; } catch { n = 0; }
    }
    map[id] = (map[id] || 0) + n;
  }
  return map;
});
function soldSeats(ev) {
  return soldByEvent.value[ev.id] || 0;
}
function sellableCapacity(ev) {
  const maxCol = Math.max(1, Math.min(52, Math.floor(Number(ev.fields.MaxColumn) || 26)));
  const reserved = reservedRowMap(ev);
  const reservedSeats = Object.keys(reserved).reduce((sum, label) => {
    const i = rowLabelToIndex(label);
    return sum + (i >= 0 ? widthForRowIndex(ev, i, maxCol) : 0);
  }, 0);
  return Math.max(0, seatCapacity(ev) - reservedSeats);
}
function soldPillClass(ev) {
  const cap = sellableCapacity(ev);
  if (cap <= 0) return "off";
  const pct = soldSeats(ev) / cap;
  if (pct >= 1) return "on";
  return pct >= 0.5 ? "mid" : "off";
}

async function unlock() {
  const ok = await tryUnlockPin(pin.value);
  if (ok) {
    unlocked.value = true;
    pinError.value = false;
    await load();
    await loadBookings();
  } else {
    pinError.value = true;
  }
}

function resetForm() {
  editingId.value = null;
  Object.assign(form, emptyForm());
  paintMode.value = "off";
  bundleDraft.value = [];
  bundlePrice.value = 0;
  nextTick(() => {
    if (descEditor.value) descEditor.value.innerHTML = "";
  });
}

// One-click clone for multi-showtime days: copies every hall/display field
// (poster, zones, front rows, per-seat rules) from the source event and
// creates it ACTIVE. The admin then just edits ShowDate/StartTime — seat
// availability is per-event, so each showtime is a standalone event.
async function duplicate(ev) {
  const f = ev.fields || {};
  const fields = {
    Title: String(f.Title || "").trim(),
    Venue: f.Venue || "",
    Description: f.Description || null,
    ShowDate: f.ShowDate ? String(f.ShowDate).slice(0, 10) : null,
    StartTime: String(f.StartTime || "").trim() || null,
    SaleStarts: String(f.SaleStarts || "").trim() || null,
    Price: Number(f.Price) || 0,
    MaxColumn: Number(f.MaxColumn) || 26,
    MaxSeats: Math.max(1, Math.floor(Number(f.MaxSeats) || 8)),
    FrontRows: f.FrontRows || null,
    Zones: f.Zones || null,
    Poster: f.Poster || null,
    SeatOverrides: f.SeatOverrides || null,
    Bundles: f.Bundles || null,
    FinanceInstructions: f.FinanceInstructions || null,
    IsActive: true,
  };
  if (Number(f.TotalRows)) fields.TotalRows = Number(f.TotalRows);
  try {
    await createEvent(fields);
    await load();
    showToast(t("duplicate_ok"));
  } catch (e) {
    console.error(e);
    const msg = e?.response?.data?.message || e?.message || t("save_failed");
    showToast(msg, "error", 6000);
  }
}

function parseZonesField(raw) {
  if (!raw) return [];
  let z = raw;
  if (typeof raw === "string") {
    try {
      z = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(z)) return [];
  return z
    .filter((e) => e && e.RowFrom && (e.Price || e.ReservedFor))
    .map((e) => ({
      RowFrom: String(e.RowFrom).toUpperCase(),
      RowTo: String(e.RowTo ?? e.RowFrom).toUpperCase(),
      Price: Number(e.Price) || 0,
      Color: String(e.Color ?? e.color ?? ""),
      SaleStarts: String(e.SaleStarts ?? e.saleStarts ?? "").trim(),
      ReservedFor: String(e.ReservedFor ?? e.reservedFor ?? "").trim(),
      FinanceCall: Boolean(e.FinanceCall ?? e.financeCall),
    }));
}

// Parse the FrontRows field (JSON array of per-row seat counts) into a
// {count, width} pair for the two admin inputs.
function parseFrontRowsField(raw) {
  let arr = raw;
  if (typeof raw === "string") {
    try {
      arr = JSON.parse(raw);
    } catch {
      arr = null;
    }
  }
  if (!Array.isArray(arr) || !arr.length) return { count: 0, width: 10 };
  const nums = arr
    .map((n) => Math.max(1, Math.floor(Number(n) || 0)))
    .filter((n) => n > 0);
  if (!nums.length) return { count: 0, width: 10 };
  return { count: nums.length, width: Math.max(...nums) };
}

// Serialize the per-seat rule maps for NocoDB (null when empty).
function serializeOverrides() {
  const out = {};
  for (const [seat, o] of Object.entries(form.Overrides)) {
    const price = Number(o.Price) || 0;
    const sale = String(o.SaleStarts || "").trim();
    const color = String(o.Color || "").trim();
    if (!price && !sale && !color) continue;
    out[seat] = {
      ...(price ? { Price: price } : {}),
      ...(sale ? { SaleStarts: sale } : {}),
      ...(color ? { Color: color } : {}),
    };
  }
  return Object.keys(out).length ? JSON.stringify(out) : null;
}
function serializeBundles() {
  const out = form.Bundles
    .filter((b) => Array.isArray(b.Seats) && b.Seats.length >= 2 && Number(b.Price) > 0)
    .map((b) => ({ Seats: b.Seats, Price: Number(b.Price) }));
  return out.length ? JSON.stringify(out) : null;
}
function parseOverridesField(raw) {
  let v = raw;
  if (typeof raw === "string") {
    try {
      v = JSON.parse(raw);
    } catch {
      v = null;
    }
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  const out = {};
  for (const [k, o] of Object.entries(v)) {
    const seat = String(k).toUpperCase();
    const price = Number(o?.Price ?? o?.price ?? 0);
    const sale = String(o?.SaleStarts ?? o?.saleStarts ?? "").trim();
    const color = String(o?.Color ?? o?.color ?? "").trim();
    if (price > 0 || sale || color)
      out[seat] = {
        ...(price ? { Price: price } : {}),
        ...(sale ? { SaleStarts: sale } : {}),
        ...(color ? { Color: color } : {}),
      };
  }
  return out;
}
function parseBundlesField(raw) {
  let v = raw;
  if (typeof raw === "string") {
    try {
      v = JSON.parse(raw);
    } catch {
      v = null;
    }
  }
  if (!Array.isArray(v)) return [];
  return v
    .map((b) => ({
      Seats: (Array.isArray(b?.Seats ?? b?.seats) ? b.Seats ?? b.seats : []).map((s) =>
        String(s).toUpperCase()
      ),
      Price: Number(b?.Price ?? b?.price ?? 0),
    }))
    .filter((b) => b.Seats.length >= 2 && b.Price > 0);
}

function edit(ev) {
  editingId.value = ev.id;
  form.Title = ev.fields.Title || "";
  form.Venue = ev.fields.Venue || "";
  form.Poster = ev.fields.Poster || "";
  form.Description = sanitizeRichText(String(ev.fields.Description || ""));
  nextTick(paintDescription);
  form.ShowDate = normalizeDate(ev.fields.ShowDate);
  form.StartTime = ev.fields.StartTime || "";
  form.SaleStarts = String(ev.fields.SaleStarts || "").trim();
  form.Price = Number(ev.fields.Price) || 0;
  // TotalRows is the size source; fall back to the legacy MaxRow letter for
  // events created before TotalRows existed.
  form.TotalRows = totalRowsOf(ev);
  form.MaxColumn = Number(ev.fields.MaxColumn) || 26;
  form.MaxSeats = Number(ev.fields.MaxSeats) || 8;
  form.IsActive = Boolean(ev.fields.IsActive);
  form.FinanceInstructions = String(ev.fields.FinanceInstructions || "");
  form.Zones = parseZonesField(ev.fields.Zones);
  form.Overrides = parseOverridesField(ev.fields.SeatOverrides);
  form.Bundles = parseBundlesField(ev.fields.Bundles);
  paintMode.value = "off";
  bundleDraft.value = [];
  const fr = parseFrontRowsField(ev.fields.FrontRows);
  form.FrontCount = fr.count;
  form.FrontWidth = fr.width;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function save() {
  if (!form.Title) return;
  saving.value = true;
  try {
    const total = Math.max(1, Math.min(100, Math.floor(Number(form.TotalRows) || 16)));
    // Safety net: a data-URL poster over the LongText cap (pasted URL, or a
    // record saved before adaptive compression) would 4xx on write. Re-encode
    // it down; if it still won't fit, fall back to the raw value and let the
    // error surface rather than silently dropping the image.
    const poster = await fitPosterToLimit(String(form.Poster || "").trim());
    const fields = {
      Title: form.Title,
      Venue: form.Venue,
      Poster: poster || null,
      Description: sanitizeRichText(String(form.Description || "")) || null,
      ShowDate: form.ShowDate,
      StartTime: form.StartTime,
      SaleStarts: String(form.SaleStarts || "").trim() || null,
      Price: Number(form.Price) || 0,
      TotalRows: total,
      MaxColumn: Number(form.MaxColumn) || 26,
      MaxSeats: Math.max(1, Math.floor(Number(form.MaxSeats) || 8)),
      IsActive: Boolean(form.IsActive),
      SeatOverrides: serializeOverrides(),
      Bundles: serializeBundles(),
      FinanceInstructions: String(form.FinanceInstructions || "").trim() || null,
      Zones: form.Zones.length
        ? JSON.stringify(
            form.Zones
              .filter((z) => z.RowFrom && (Number(z.Price) > 0 || String(z.ReservedFor || "").trim()))
              .map((z) => ({
                RowFrom: z.RowFrom,
                RowTo: z.RowTo || z.RowFrom,
                Price: Number(z.Price) || 0,
                ...(String(z.Color || "").trim() ? { Color: String(z.Color).trim() } : {}),
                ...(String(z.SaleStarts || "").trim() ? { SaleStarts: String(z.SaleStarts).trim() } : {}),
                ...(String(z.ReservedFor || "").trim()
                  ? { ReservedFor: String(z.ReservedFor).trim() }
                  : {}),
                ...(z.FinanceCall && !String(z.ReservedFor || "").trim()
                  ? { FinanceCall: true }
                  : {}),
              }))
          )
        : null,
    };
    // Front rows + total are a per-event setting fixed at creation. On a NEW
    // event we serialize FrontRows from the count/width inputs; on an edit we
    // leave the stored FrontRows/TotalRows untouched (inputs are disabled when
    // editing).
    if (!editingId.value) {
      const fc = Math.max(0, Math.min(total, Math.floor(Number(form.FrontCount) || 0)));
      const fw = Math.max(1, Math.min(52, Math.floor(Number(form.FrontWidth) || 10)));
      fields.FrontRows = fc ? JSON.stringify(Array(fc).fill(fw)) : null;
    }
    if (editingId.value) {
      await updateEvent(editingId.value, fields);
    } else {
      await createEvent(fields);
    }
    resetForm();
    await load();
    showToast(t("saved_ok"));
  } catch (e) {
    console.error(e);
    const msg = e?.response?.data?.message || e?.message || t("save_failed");
    showToast(msg, "error", 6000);
  } finally {
    saving.value = false;
  }
}

async function remove(ev) {
  if (!confirm(t("confirm_delete"))) return;
  try {
    await deleteEvent(ev.id);
    await load();
    await loadBookings();
  } catch (e) {
    console.error(e);
  }
}

onMounted(async () => {
  if (unlocked.value) {
    await load();
    await loadBookings();
  }
});
</script>

<style scoped>
.admin {
  display: flex;
  flex-direction: column;
  gap: var(--page-gap);
}
.page-title {
  margin: 0.2rem 0 0;
  font-size: 1.4rem;
}
.card {
  padding: var(--card-pad);
}
.pin-card {
  max-width: 360px;
  margin: 1rem auto 0;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.hint {
  color: var(--muted);
  font-size: 0.85rem;
  margin: 0;
}
.form-section {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.section-title {
  margin: 0;
  font-size: 1.05rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.9rem;
}
.grid-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.9rem;
}
@media (max-width: 520px) {
  .grid-3 {
    grid-template-columns: 1fr 1fr;
  }
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
}
.list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.8rem;
}
.list-head .section-title {
  margin: 0;
}
.list-head-tools {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.export-btn {
  white-space: nowrap;
}
/* booking-history status filter */
.status-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  justify-content: flex-end;
}
.status-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}
.status-tab:hover {
  color: var(--text);
  border-color: var(--muted);
}
.status-tab-count {
  padding: 0 0.35rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  font-variant-numeric: tabular-nums;
  font-size: 0.72rem;
}
.status-tab.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.status-tab.active .status-tab-count {
  background: rgba(0, 0, 0, 0.22);
}
.status-tab.pending.active {
  background: var(--pending);
  border-color: var(--pending);
  color: #241c00;
}
.status-tab.cancelled.active {
  background: var(--muted);
  border-color: var(--muted);
  color: var(--surface);
}
@media (max-width: 600px) {
  .list-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  .status-tabs {
    justify-content: flex-start;
  }
}
.count {
  color: var(--muted);
  font-size: 0.85rem;
}
.event-rows {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.event-row {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: var(--row-pad);
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
}
.er-thumb {
  width: 36px;
  aspect-ratio: 3 / 4;
  flex: none;
  border-radius: 6px;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  font-size: 0.9rem;
}
.er-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.er-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.er-name {
  font-weight: 600;
  font-size: 0.9rem;
}
.er-meta {
  color: var(--muted);
  font-size: 0.75rem;
}
.pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  white-space: nowrap;
}
.pill.on {
  background: var(--free-bg);
  color: var(--free);
}
.pill.mid {
  background: var(--accent-bg);
  color: var(--accent-soft);
}
.pill.off {
  background: var(--occupied-bg);
  color: var(--muted);
}
.sold-pill i {
  margin-right: 0.3rem;
}
.er-actions {
  display: flex;
  gap: 0.4rem;
  flex: none;
}
/* phones: the icon buttons can't fit beside the event title (4 of them now) —
   let the row wrap so the actions drop to their own line instead of pushing
   the page into horizontal scroll. */
@media (max-width: 600px) {
  .event-row {
    flex-wrap: wrap;
  }
  .er-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
.br-actions {
  display: flex;
  gap: 0.4rem;
}
.ok {
  color: var(--free);
  border-color: rgba(46, 160, 67, 0.4);
}
.ok:hover {
  background: var(--free-bg);
}
.danger {
  color: var(--danger);
  border-color: var(--danger-border);
}
.booking-rows {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.booking-row {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: var(--row-pad);
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  cursor: pointer;
  user-select: none;
}
.booking-row:active {
  border-color: var(--accent-soft);
}
.br-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.br-name {
  font-weight: 600;
  font-size: 0.88rem;
}
.br-showtime {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--accent-soft);
  background: var(--accent-bg);
  border: 1px solid var(--accent-border);
  border-radius: 6px;
  padding: 0.1rem 0.45rem;
  font-size: 0.74rem;
  font-weight: 700;
  font-family: monospace;
  align-self: flex-start;
}
.br-meta {
  color: var(--muted);
  font-size: 0.74rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.br-created {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--muted);
  font-size: 0.72rem;
  font-family: monospace;
}
.br-paid {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  align-self: flex-start;
  margin-top: 0.1rem;
  color: var(--gold);
  background: rgba(212, 160, 23, 0.14);
  border: 1px solid rgba(212, 160, 23, 0.45);
  border-radius: 6px;
  padding: 0.1rem 0.45rem;
  font-size: 0.74rem;
  font-weight: 700;
  font-family: monospace;
}
.br-chev {
  flex: none;
  color: var(--muted);
  font-size: 0.8rem;
}
.br-slip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  align-self: flex-start;
  margin-top: 0.1rem;
  color: var(--accent-soft);
  background: rgba(58, 151, 222, 0.14);
  border: 1px solid rgba(58, 151, 222, 0.45);
  border-radius: 6px;
  padding: 0.1rem 0.45rem;
  font-size: 0.74rem;
}
/* booking detail modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}
.modal {
  position: relative;
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: var(--card-pad);
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  box-shadow: var(--shadow);
}
/* per-event seat view modal (admin) */
.modal.seat-view-modal {
  max-width: 980px;
  /* flex item: without this the grid's min-content width pushes the modal
     wider than the viewport on phones (page-level horizontal scroll) */
  min-width: 0;
}
.sv-head {
  align-items: flex-start;
}
.sv-head-info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}
.sv-sub {
  font-size: 0.78rem;
  color: var(--muted);
}
.sv-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.sv-stat {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 0.78rem;
  color: var(--muted);
}
.sv-stat i {
  font-size: 0.75rem;
}
.sv-stat.sv-free i,
.sv-stat.sv-free b {
  color: var(--free);
}
.sv-stat.sv-pending {
  border-color: rgba(227, 179, 65, 0.45);
  color: var(--pending);
}
.sv-stat.sv-pending i {
  color: var(--pending);
}
.sv-stat.sv-confirmed {
  border-color: rgba(120, 130, 145, 0.45);
}
.sv-stat.sv-confirmed i {
  color: var(--confirmed);
}
.sv-grid {
  overflow: auto;
}
/* SeatGrid's section is a centred flex column, so the grid sizes to its
   max-content width and blows out the modal on phones. Let it fill the modal
   (1fr columns then shrink instead of forcing horizontal page scroll). */
.sv-grid :deep(.grid-section) {
  align-items: stretch;
}
.sv-grid :deep(.seat-grid) {
  width: 100%;
}
.sv-hint {
  margin: 0;
}
/* phones: 9px cells are untappable — keep a readable minimum and scroll the
   map inside the modal instead (pinch-zoom still works too). */
@media (max-width: 600px) {
  .modal.seat-view-modal {
    padding: 0.85rem;
  }
  .sv-grid :deep(.seat-grid) {
    min-width: 580px;
  }
}
.modal-close {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  background: none;
  border: none;
  color: var(--muted);
  font-size: 1.1rem;
  cursor: pointer;
  padding: 0.3rem;
}
.modal-close:hover {
  color: var(--accent-soft);
}
.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  padding-right: 1.4rem;
}
.modal-title {
  font-size: 1.05rem;
  font-weight: 700;
}
.modal-body {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.md-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.88rem;
  border-bottom: 1px solid var(--border);
  padding-bottom: 0.45rem;
}
.md-row span {
  color: var(--muted);
  flex: none;
}
.md-row b {
  text-align: right;
  word-break: break-word;
}
.md-row-paid {
  background: rgba(212, 160, 23, 0.12);
  border: 1.5px solid rgba(212, 160, 23, 0.55);
  border-radius: 9px;
  padding: 0.5rem 0.65rem;
}
.md-row-paid span {
  color: var(--gold);
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.md-row-paid b {
  color: var(--gold);
  font-family: monospace;
  font-size: 1rem;
  font-weight: 800;
}
/* Finance payment log (pending bookings): transfer date + notes + save */
.finance-log {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  border-top: 1px solid var(--border);
  margin-top: 0.4rem;
  padding-top: 0.7rem;
}
.finance-log-label {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--muted);
}
.finance-log-input {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.45rem 0.6rem;
  font-size: 0.9rem;
  font-family: var(--font);
  color-scheme: dark;
  width: 100%;
  box-sizing: border-box;
}
.finance-log-notes {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.45rem 0.6rem;
  font-size: 0.88rem;
  font-family: var(--font);
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
}
.finance-log .btn {
  align-self: flex-start;
  padding: 0.45rem 0.9rem;
  font-size: 0.85rem;
}
.admin-slip-drop {
  display: flex;
}
.admin-slip-picker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  width: 100%;
  background: var(--surface);
  border: 1px dashed rgba(58, 151, 222, 0.55);
  border-radius: 8px;
  padding: 0.5rem 0.85rem;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--accent-soft);
  cursor: pointer;
}
.admin-slip-picker:hover {
  border-color: var(--accent-soft);
}
.admin-slip-picker.uploading {
  opacity: 0.7;
  cursor: wait;
}
.admin-slip-preview {
  position: relative;
  display: inline-block;
  max-width: 180px;
}
.admin-slip-preview img {
  display: block;
  width: 100%;
  max-height: 150px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--border);
  cursor: pointer;
}
.admin-slip-remove {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: rgba(6, 18, 31, 0.8);
  color: #fff;
  font-size: 0.8rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.admin-slip-remove:hover {
  background: var(--danger);
}
.zone-finance-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--accent-soft);
  background: rgba(58, 151, 222, 0.1);
  border: 1px solid rgba(58, 151, 222, 0.35);
  border-radius: 7px;
  padding: 0.3rem 0.55rem;
  cursor: pointer;
  white-space: nowrap;
}
.finance-instr-input {
  width: 100%;
  box-sizing: border-box;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 9px;
  color: var(--text);
  font-family: inherit;
  font-size: 0.88rem;
  line-height: 1.5;
  padding: 0.6rem 0.7rem;
  resize: vertical;
  min-height: 4rem;
}
.finance-instr-input:focus {
  outline: none;
  border-color: var(--accent);
}
.zone-finance-toggle input {
  width: auto;
  margin: 0;
}
.modal-actions {
  display: flex;
  gap: 0.6rem;
}
/* slip row in the booking modal + full-size lightbox */
.md-row-slip {
  background: rgba(58, 151, 222, 0.1);
  border: 1.5px solid rgba(58, 151, 222, 0.45);
  border-radius: 9px;
  padding: 0.5rem 0.65rem;
}
.md-row-slip span {
  color: var(--accent-soft);
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.slip-view-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border: 1px solid rgba(58, 151, 222, 0.55);
  background: var(--accent-bg);
  color: var(--accent-soft);
  border-radius: 8px;
  padding: 0.35rem 0.7rem;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}
.slip-view-btn:hover {
  border-color: var(--accent-soft);
}
.ticket-link-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.ticket-link-actions a.slip-view-btn {
  text-decoration: none;
  color: inherit;
}
.md-row-ticket {
  align-items: center;
}
.slip-viewer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 1.5rem;
}
.slip-viewer-backdrop img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
  object-fit: contain;
}
.slip-viewer-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.slip-viewer-close:hover {
  background: rgba(255, 255, 255, 0.3);
}
.modal-actions .btn {
  flex: 1;
}
.error {
  color: var(--danger);
  font-size: 0.85rem;
}
.zones-box {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: var(--box-pad);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  background: var(--surface-2);
}
.front-rows-box {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: var(--box-pad);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: var(--surface-2);
}
.poster-box {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: var(--box-pad);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  background: var(--surface-2);
}
.poster-box-head .section-title {
  margin: 0;
  font-size: 0.95rem;
}
.desc-box {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: var(--box-pad);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  background: var(--surface-2);
}
.desc-box-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
}
.desc-box-head .section-title {
  margin: 0;
  font-size: 0.95rem;
}
.rt-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  padding: 0.45rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
}
.rt-toolbar button {
  min-width: 2rem;
  height: 2rem;
  padding: 0 0.45rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--surface-2);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 700;
}
.rt-toolbar button:hover {
  border-color: var(--accent);
  color: var(--accent-soft);
}
.rt-sep {
  width: 1px;
  height: 1.4rem;
  background: var(--border);
  margin: 0 0.2rem;
}
.rt-color-dot {
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.25);
  cursor: pointer;
  padding: 0;
}
.rt-color-dot:hover {
  transform: scale(1.15);
}
.rt-color-pick {
  position: relative;
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);
}
.rt-color-pick input[type="color"] {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.rt-editor {
  min-height: 9rem;
  max-height: 24rem;
  overflow-y: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0.7rem 0.85rem;
  color: var(--text);
  line-height: 1.55;
}
.rt-editor:focus {
  outline: none;
  border-color: var(--accent);
}
.rt-editor[data-placeholder]:empty::before {
  content: attr(data-placeholder);
  color: var(--muted);
}
.rt-editor h2 {
  font-size: 1.15rem;
  margin: 0.5rem 0 0.25rem;
}
.rt-editor h3 {
  font-size: 1rem;
  margin: 0.4rem 0 0.2rem;
}
.rt-editor p {
  margin: 0.3rem 0;
}
.rt-editor ul,
.rt-editor ol {
  margin: 0.3rem 0;
  padding-left: 1.4rem;
}
.toast {
  position: fixed;
  left: 50%;
  bottom: 1.5rem;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.7rem 1.1rem;
  background: var(--surface-2);
  border: 1px solid var(--accent-border);
  border-radius: 10px;
  color: var(--text);
  font-size: 0.9rem;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
  z-index: 50;
  max-width: 90vw;
}
.toast.error {
  border-color: var(--danger-border);
  color: var(--danger);
}
.toast i {
  font-size: 1rem;
}
.poster-editor {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
}
.poster-preview {
  width: 108px;
  aspect-ratio: 3 / 4;
  flex: none;
  border-radius: 10px;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
}
.poster-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.poster-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 600;
}
.poster-empty i {
  font-size: 1.5rem;
  color: var(--accent);
  opacity: 0.8;
}
.poster-controls {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}
.poster-upload-btn {
  cursor: pointer;
}
.poster-url-input {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.5rem 0.65rem;
  font-size: 0.85rem;
  font-family: inherit;
}
.poster-url-input:focus {
  outline: none;
  border-color: var(--accent);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@media (max-width: 480px) {
  .poster-preview {
    width: 90px;
  }
}
.front-rows-box .grid-3 {
  grid-template-columns: 1fr 1fr;
}
.zones-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.zones-head .section-title {
  margin: 0;
  font-size: 0.95rem;
}
.zones-empty {
  color: var(--muted);
  font-size: 0.82rem;
}
.zone-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.zone-card {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: var(--sp-2);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
}
.zone-row-2 {
  gap: 0.5rem;
}
.zone-color {
  flex: none;
  width: 38px;
  height: 30px;
  padding: 2px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
}
.zone-reserved {
  flex: 1;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.45rem 0.6rem;
  font-family: inherit;
  font-size: 0.9rem;
}
.zone-sale {
  flex: 1.4;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.45rem 0.6rem;
  font-family: inherit;
  font-size: 0.82rem;
  color-scheme: dark;
}
/* seat-rules paint editor */
.paint-modes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.paint-modes .btn.active {
  border-color: var(--accent);
  color: var(--accent-soft);
  background: var(--accent-bg);
}
.paint-value {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: var(--sp-2);
  font-size: 0.85rem;
}
.paint-value > label {
  color: var(--muted);
  font-weight: 600;
  flex: none;
}
.paint-value input {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.4rem 0.55rem;
  font-family: inherit;
  font-size: 0.85rem;
  color-scheme: dark;
}
.paint-value .hint {
  font-size: 0.75rem;
}
.bundle-draft-seats {
  flex: 1 1 100%;
  min-height: 1.2em;
  color: var(--accent-soft);
  font-weight: 700;
  font-size: 0.85rem;
}
.bundle-draft-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}
.bundle-draft-row input {
  flex: 1;
  min-width: 0;
}
.rule-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.rule-list-title {
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-right: 0.2rem;
}
.chip-rule {
  gap: 0.35rem;
  font-size: 0.78rem;
}
.chip-rule em {
  font-style: normal;
  color: var(--gold);
  font-weight: 600;
}
.rule-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex: none;
  border: 1px solid var(--border);
}
.chip-rule .chip-x {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 0 0.1rem;
  font-size: 0.75rem;
}
.chip-rule .chip-x:hover {
  color: var(--danger);
}
.zone-row input[disabled] {
  opacity: 0.5;
}
.zone-row select {
  flex: none;
  width: 56px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.45rem 0.3rem;
  font-family: inherit;
  font-size: 0.9rem;
  text-align: center;
}
.zone-row input {
  flex: 1;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0.45rem 0.6rem;
  font-family: inherit;
  font-size: 0.9rem;
}
.zone-dash {
  color: var(--muted);
}
.zone-remove {
  flex: none;
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-size: 1rem;
  padding: 0.3rem;
}
.zone-remove:hover {
  color: var(--accent-soft);
}
.zones-warn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--gold);
  font-size: 0.78rem;
  background: rgba(212, 160, 23, 0.1);
  border: 1px solid rgba(212, 160, 23, 0.3);
  border-radius: 8px;
  padding: 0.45rem 0.6rem;
}
.preview-box {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: var(--box-pad);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  background: var(--surface);
}
.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.preview-head .section-title {
  margin: 0;
  font-size: 0.95rem;
}
.preview-scroll {
  overflow-x: auto;
  padding-bottom: 0.3rem;
}
.state {
  text-align: center;
  color: var(--muted);
  padding: var(--state-pad);
  font-size: 0.9rem;
}
</style>
