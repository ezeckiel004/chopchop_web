export interface PrintOrderItem {
  name?: string;
  productNameSnapshot?: string;
  quantity?: number;
  qty?: number;
  unitPriceSnapshot?: number | string;
  price?: number | string;
  note?: string;
}

export interface PrintOrderData {
  orderNumber: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  orderMode?: string;
  tableNumber?: number | string | null;
  items: PrintOrderItem[];
  totalAmount: number | string;
  discountAmount?: number | string;
  deliveryFee?: number | string;
  paymentMethod?: string;
  paymentStatus?: string;
  createdAt?: string | Date;
  restaurantName?: string;
  restaurantPhone?: string;
  restaurantAddress?: string;
}

export function printThermalReceipt(order: PrintOrderData, type: "kitchen" | "customer" = "kitchen") {
  const isKitchen = type === "kitchen";
  const now = order.createdAt ? new Date(order.createdAt) : new Date();
  const dateStr = now.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

  const modeUpper = (order.orderMode || "").toUpperCase();
  let modeLabel = "À EMPORTER";
  let modeBadge = "🛍️ À EMPORTER";

  if (modeUpper.includes("DINE") || modeUpper.includes("SUR-PLACE") || modeUpper.includes("SUR_PLACE")) {
    modeLabel = order.tableNumber ? `SUR PLACE - TABLE ${order.tableNumber}` : "SUR PLACE";
    modeBadge = `🍽️ ${modeLabel}`;
  } else if (modeUpper.includes("DELIV") || modeUpper.includes("LIVRAISON")) {
    modeLabel = "LIVRAISON À DOMICILE";
    modeBadge = "🛵 LIVRAISON";
  }

  const customerName = order.customerName || "Client";
  const items = order.items || [];
  const total = Number(order.totalAmount || 0);
  const discount = Number(order.discountAmount || 0);
  const delivery = Number(order.deliveryFee || 0);
  const subtotal = total + discount - delivery;

  const itemsHtml = items.map((item) => {
    const name = item.productNameSnapshot || item.name || "Article";
    const q = item.quantity ?? item.qty ?? 1;
    const p = Number(item.unitPriceSnapshot ?? item.price ?? 0);
    const lineTotal = (q * p).toLocaleString("fr-FR") + " F";
    const note = item.note ? `<div class="item-note">⚠️ NOTE : <b>${escapeHtml(item.note)}</b></div>` : "";

    return `
      <div class="item-row">
        <div class="item-main">
          <span class="item-qty">[ ${q}x ]</span>
          <span class="item-name">${escapeHtml(name)}</span>
        </div>
        ${!isKitchen ? `<div class="item-price">${lineTotal}</div>` : ""}
      </div>
      ${note}
    `;
  }).join("");

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="utf-8">
      <title>Ticket #${order.orderNumber}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: 'Courier New', Courier, monospace;
          background: #fff;
          color: #000;
          font-size: 13px;
          line-height: 1.35;
          width: 76mm;
          max-width: 80mm;
          margin: 0 auto;
          padding: 8px 4px 20px 4px;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .bold { font-weight: bold; }
        
        .header { text-align: center; margin-bottom: 8px; }
        .rest-name { font-size: 18px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase; }
        .rest-info { font-size: 11px; margin-top: 2px; }
        
        .type-banner {
          border: 2px dashed #000;
          padding: 6px;
          text-align: center;
          font-size: 14px;
          font-weight: 900;
          margin: 8px 0;
          letter-spacing: 1px;
        }
        
        .order-num {
          font-size: 22px;
          font-weight: 900;
          text-align: center;
          margin: 6px 0 4px 0;
          letter-spacing: 1px;
        }

        .meta-table { width: 100%; font-size: 12px; margin: 6px 0; }
        .meta-table td { padding: 1px 0; }
        .meta-table td:last-child { text-align: right; }
        
        .dashed-line {
          border-top: 1px dashed #000;
          margin: 8px 0;
          width: 100%;
        }
        .double-line {
          border-top: 2px solid #000;
          margin: 8px 0;
          width: 100%;
        }
        
        .items-section { margin: 6px 0; }
        .items-header { font-size: 12px; font-weight: bold; margin-bottom: 4px; text-transform: uppercase; }
        .item-row { display: flex; justify-content: space-between; align-items: flex-start; margin: 4px 0 2px 0; }
        .item-main { display: flex; gap: 6px; flex: 1; }
        .item-qty { font-weight: 900; font-size: 14px; white-space: nowrap; }
        .item-name { font-weight: bold; font-size: 13px; word-break: break-word; }
        .item-price { font-weight: bold; font-size: 12px; white-space: nowrap; margin-left: 8px; }
        .item-note {
          background: #f0f0f0;
          border-left: 3px solid #000;
          padding: 3px 6px;
          margin: 2px 0 4px 18px;
          font-size: 12px;
        }

        .totals-table { width: 100%; font-size: 12px; margin-top: 6px; }
        .totals-table td { padding: 2px 0; }
        .totals-table td:last-child { text-align: right; }
        .total-row td { font-size: 17px; font-weight: 900; padding-top: 4px; }

        .footer {
          text-align: center;
          margin-top: 14px;
          font-size: 11px;
        }

        @media print {
          @page {
            size: 80mm auto;
            margin: 0;
          }
          body {
            width: 100%;
            padding: 4mm;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="rest-name">${escapeHtml(order.restaurantName || "ChopChop")}</div>
        ${order.restaurantAddress ? `<div class="rest-info">${escapeHtml(order.restaurantAddress)}</div>` : ""}
        ${order.restaurantPhone ? `<div class="rest-info">Tél : ${escapeHtml(order.restaurantPhone)}</div>` : ""}
      </div>

      <div class="type-banner">
        ${isKitchen ? "BON DE CUISINE" : "TICKET CLIENT"} — ${modeBadge}
      </div>

      <div class="order-num">#${escapeHtml(order.orderNumber)}</div>
      
      <table class="meta-table">
        <tr>
          <td><b>Date :</b> ${dateStr} à ${timeStr}</td>
          <td></td>
        </tr>
        <tr>
          <td><b>Client :</b> ${escapeHtml(customerName)}</td>
          <td>${order.customerPhone ? escapeHtml(order.customerPhone) : ""}</td>
        </tr>
        ${order.customerAddress ? `<tr><td colspan="2"><b>Adresse :</b> ${escapeHtml(order.customerAddress)}</td></tr>` : ""}
        ${order.tableNumber ? `<tr><td><b>Table :</b> N° ${escapeHtml(String(order.tableNumber))}</td><td></td></tr>` : ""}
      </table>

      <div class="dashed-line"></div>

      <div class="items-section">
        <div class="items-header">COMMANDE :</div>
        ${itemsHtml}
      </div>

      <div class="dashed-line"></div>

      ${!isKitchen ? `
        <table class="totals-table">
          <tr>
            <td>Sous-total</td>
            <td>${subtotal.toLocaleString("fr-FR")} FCFA</td>
          </tr>
          ${delivery > 0 ? `
            <tr>
              <td>Frais de livraison</td>
              <td>${delivery.toLocaleString("fr-FR")} FCFA</td>
            </tr>
          ` : ""}
          ${discount > 0 ? `
            <tr>
              <td>Réduction</td>
              <td>-${discount.toLocaleString("fr-FR")} FCFA</td>
            </tr>
          ` : ""}
          <tr class="total-row">
            <td>TOTAL :</td>
            <td>${total.toLocaleString("fr-FR")} FCFA</td>
          </tr>
        </table>
        <div class="meta-table" style="margin-top: 6px;">
          <div><b>Paiement :</b> ${escapeHtml(order.paymentMethod || "ESPÈCES")} (${escapeHtml(order.paymentStatus || "EN ATTENTE")})</div>
        </div>
      ` : `
        <div class="text-center bold" style="font-size: 13px; margin: 6px 0;">
          TOTAL ARTICLES : ${items.reduce((acc, i) => acc + (i.quantity ?? i.qty ?? 1), 0)}
        </div>
      `}

      <div class="double-line"></div>

      <div class="footer">
        <div>Propulsé par ChopChop Africa 🍴</div>
        <div style="font-size: 10px; margin-top: 2px;">chopchopweb.vercel.app</div>
      </div>

      <script>
        window.addEventListener('load', function() {
          setTimeout(function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 300);
          }, 150);
        });
      </script>
    </body>
    </html>
  `;

  const printWindow = window.open("", "_blank", "width=420,height=700");
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
