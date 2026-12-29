import { addDaysISO, addMonthsISO, getTodayISO } from "../utils/dates";
export const OWNER_AVATAR = "/profile.png";
export const LAPTOP_IMAGE = "/src/assets/images/preview_laptop_asset_1798343255136.jpg";
export const SMARTPHONE_IMAGE = "/src/assets/images/preview_smartphone_product_1798344730642.jpg";
export const WASHER_IMAGE = "/src/assets/images/preview_appliance_washer_1798344732750.jpg";
export const MONITOR_IMAGE = "/src/assets/images/preview_monitor_display_1798344733240.jpg";
export const CAMERA_IMAGE = "/src/assets/images/preview_camera_asset_1798343256685.jpg";
export const INITIAL_SETTINGS = {
  name: "Maya Perera",
  email: "maya.perera@lifevault.app",
  avatarUrl: OWNER_AVATAR,
  defaultCurrency: "LKR",
  warningWindowDays: 30,
  defaultInAppReminders: true,
  defaultEmailReminders: true
};
export function createSeedProducts() {
  const today = getTodayISO();
  return [
    {
      id: "prod-dell-xps",
      name: "Dell XPS 15",
      category: "Computers",
      brand: "Dell",
      model: "XPS 15 9530",
      serialNumber: "DXPS-9530-48291",
      imageUrl: LAPTOP_IMAGE,
      purchasePrice: 45e4,
      currency: "LKR",
      purchaseDate: today,
      sellerName: "ABC Computers",
      sellerLocation: "Colombo 04 \xB7 Bambalapitiya Branch",
      sellerContact: "+94 11 258 4410 \xB7 support@abccomputers.lk",
      notes: "1-year comprehensive hardware warranty starts today. Keep original charger and box for warranty claims.",
      ownershipStatus: "active",
      warrantyAvailability: "yes",
      warranties: [
        {
          id: "war-dell-1",
          warrantyType: "manufacturer",
          provider: "Dell Authorised Service Centre",
          startDate: today,
          durationMonths: 12,
          expiryDate: addMonthsISO(today, 12),
          coverageNotes: "Covers motherboard, display, keyboard, battery defects, and internal hardware failures. Excludes physical or liquid damage.",
          confirmed: true
        }
      ],
      documents: [
        {
          id: "doc-dell-1",
          kind: "receipt",
          name: "dell_xps_15_purchase_receipt.pdf",
          mimeType: "application/pdf",
          sizeBytes: 642e3,
          uploadedAt: today,
          notes: "Original tax invoice stamped by ABC Computers."
        },
        {
          id: "doc-dell-2",
          kind: "warranty_card",
          name: "dell_1yr_warranty_card.pdf",
          mimeType: "application/pdf",
          sizeBytes: 498e3,
          uploadedAt: today,
          notes: "Signed warranty certificate matching serial DXPS-9530-48291."
        }
      ],
      serviceHistory: [],
      reminders: {
        days30: true,
        days7: true,
        onExpiry: true,
        inApp: true,
        email: true
      },
      activity: [
        { id: "act-dell-1", date: today, message: "Product registered with 1-year warranty starting today" },
        { id: "act-dell-2", date: today, message: "Attached purchase receipt and warranty card" }
      ],
      createdAt: today,
      updatedAt: today
    },
    {
      id: "prod-samsung-s25",
      name: "Samsung Galaxy S25",
      category: "Electronics",
      brand: "Samsung",
      model: "SM-S931B \xB7 256GB",
      serialNumber: "R5CW4029KLP",
      imageUrl: SMARTPHONE_IMAGE,
      purchasePrice: 315e3,
      currency: "LKR",
      purchaseDate: addDaysISO(today, -342),
      sellerName: "Abans Digital",
      sellerLocation: "Colombo 03 \xB7 Galle Road",
      sellerContact: "+94 11 267 8899",
      notes: "Purchased unlocked with 12-month agent warranty.",
      ownershipStatus: "active",
      warrantyAvailability: "yes",
      warranties: [
        {
          id: "war-s25-1",
          warrantyType: "manufacturer",
          provider: "Samsung Sri Lanka (Abans Care)",
          startDate: addDaysISO(today, -342),
          durationMonths: 12,
          expiryDate: addDaysISO(today, 23),
          coverageNotes: "Hardware defects and battery replacement below 80% health during warranty window.",
          confirmed: true
        }
      ],
      documents: [
        {
          id: "doc-s25-1",
          kind: "invoice",
          name: "samsung_s25_tax_invoice.pdf",
          mimeType: "application/pdf",
          sizeBytes: 518e3,
          uploadedAt: addDaysISO(today, -342),
          notes: "Shows IMEI and agent warranty sticker number."
        },
        {
          id: "doc-s25-2",
          kind: "warranty_card",
          name: "abans_warranty_card_s25.jpg",
          mimeType: "image/jpeg",
          sizeBytes: 834e3,
          uploadedAt: addDaysISO(today, -342)
        }
      ],
      serviceHistory: [
        {
          id: "srv-s25-1",
          serviceDate: addDaysISO(today, -120),
          serviceCenter: "Abans Samsung Care, Kollupitiya",
          issueDescription: "Charging port lint inspection & battery health diagnostic",
          outcome: "Cleaned and verified normal voltage draw. Covered under checkup.",
          repairCost: 0
        }
      ],
      reminders: {
        days30: true,
        days7: true,
        onExpiry: true,
        inApp: true,
        email: true
      },
      activity: [
        { id: "act-s25-1", date: addDaysISO(today, -342), message: "Registered Samsung Galaxy S25" },
        { id: "act-s25-2", date: addDaysISO(today, -120), message: "Added service visit at Abans Samsung Care" }
      ],
      createdAt: addDaysISO(today, -342),
      updatedAt: addDaysISO(today, -120)
    },
    {
      id: "prod-fujifilm-xt4",
      name: "Fujifilm X-T4 Camera",
      category: "Photography",
      brand: "Fujifilm",
      model: "X-T4 + XF 23mm f/2",
      serialNumber: "FJXT4-208411",
      imageUrl: CAMERA_IMAGE,
      purchasePrice: 485e3,
      currency: "LKR",
      purchaseDate: addDaysISO(today, -353),
      sellerName: "CameraLK",
      sellerLocation: "Colombo 05 \xB7 Havelock Town",
      sellerContact: "+94 11 781 7870 \xB7 info@cameralk.com",
      notes: "Kit includes camera body, 23mm prime lens, and extra NP-W235 battery.",
      ownershipStatus: "active",
      warrantyAvailability: "yes",
      warranties: [
        {
          id: "war-fj-1",
          warrantyType: "seller",
          provider: "CameraLK Service Division",
          startDate: addDaysISO(today, -353),
          durationMonths: 12,
          expiryDate: addDaysISO(today, 12),
          coverageNotes: "Free sensor cleaning once a year plus shutter and electronics defects.",
          confirmed: true
        }
      ],
      documents: [
        {
          id: "doc-fj-1",
          kind: "receipt",
          name: "cameralk_xt4_receipt.pdf",
          mimeType: "application/pdf",
          sizeBytes: 492e3,
          uploadedAt: addDaysISO(today, -353)
        }
      ],
      serviceHistory: [],
      reminders: {
        days30: true,
        days7: true,
        onExpiry: true,
        inApp: true,
        email: true
      },
      activity: [
        { id: "act-fj-1", date: addDaysISO(today, -353), message: "Registered Fujifilm X-T4 Camera" },
        { id: "act-fj-2", date: addDaysISO(today, -353), message: "Uploaded purchase receipt" }
      ],
      createdAt: addDaysISO(today, -353),
      updatedAt: addDaysISO(today, -353)
    },
    {
      id: "prod-lg-washer",
      name: "LG Front-Load Washing Machine",
      category: "Appliances",
      brand: "LG",
      model: "FV1209S4W \xB7 9kg",
      serialNumber: "LG-WM-9930421",
      imageUrl: WASHER_IMAGE,
      purchasePrice: 248e3,
      currency: "LKR",
      purchaseDate: addDaysISO(today, -170),
      sellerName: "Singer Mega",
      sellerLocation: "Colombo 02 \xB7 Union Place",
      sellerContact: "+94 11 540 0400",
      notes: "Warranty started on delivery & installation date (6 days after purchase).",
      ownershipStatus: "active",
      warrantyAvailability: "yes",
      warranties: [
        {
          id: "war-lg-1",
          warrantyType: "manufacturer",
          provider: "LG / Singer Home Care",
          startDate: addDaysISO(today, -164),
          durationMonths: 24,
          expiryDate: addMonthsISO(addDaysISO(today, -164), 24),
          coverageNotes: "Full parts and labour warranty for all internal components.",
          confirmed: true
        },
        {
          id: "war-lg-2",
          warrantyType: "extended",
          provider: "LG Direct Drive Motor Coverage",
          startDate: addDaysISO(today, -164),
          durationMonths: 60,
          expiryDate: addMonthsISO(addDaysISO(today, -164), 60),
          coverageNotes: "Direct drive motor parts covered; technician labour billed after year 2.",
          confirmed: true
        }
      ],
      documents: [
        {
          id: "doc-lg-1",
          kind: "invoice",
          name: "singer_lg_washer_invoice.pdf",
          mimeType: "application/pdf",
          sizeBytes: 71e4,
          uploadedAt: addDaysISO(today, -170)
        },
        {
          id: "doc-lg-2",
          kind: "warranty_certificate",
          name: "lg_installation_warranty_cert.pdf",
          mimeType: "application/pdf",
          sizeBytes: 425e3,
          uploadedAt: addDaysISO(today, -164),
          notes: "Signed by installation technician on delivery day."
        }
      ],
      serviceHistory: [],
      reminders: {
        days30: true,
        days7: true,
        onExpiry: false,
        inApp: true,
        email: true
      },
      activity: [
        { id: "act-lg-1", date: addDaysISO(today, -170), message: "Registered appliance purchase" },
        { id: "act-lg-2", date: addDaysISO(today, -164), message: "Confirmed warranty start on installation date" }
      ],
      createdAt: addDaysISO(today, -170),
      updatedAt: addDaysISO(today, -164)
    },
    {
      id: "prod-dell-monitor",
      name: 'Dell UltraSharp 27" Monitor',
      category: "Computers",
      brand: "Dell",
      model: "U2723QE \xB7 4K USB-C",
      serialNumber: "CN-0V88M2-QDC00",
      imageUrl: MONITOR_IMAGE,
      purchasePrice: 168e3,
      currency: "LKR",
      purchaseDate: addDaysISO(today, -95),
      sellerName: "Barclays Computers",
      sellerLocation: "Colombo 04 \xB7 Unity Plaza",
      sellerContact: "+94 11 255 6222",
      notes: "Open-box clearance unit sold without warranty. Receipt stored for ownership proof.",
      ownershipStatus: "active",
      warrantyAvailability: "no",
      warranties: [],
      documents: [
        {
          id: "doc-mon-1",
          kind: "receipt",
          name: "barclays_monitor_receipt.pdf",
          mimeType: "application/pdf",
          sizeBytes: 38e4,
          uploadedAt: addDaysISO(today, -95)
        }
      ],
      serviceHistory: [],
      reminders: {
        days30: false,
        days7: false,
        onExpiry: false,
        inApp: false,
        email: false
      },
      activity: [
        { id: "act-mon-1", date: addDaysISO(today, -95), message: "Registered purchase with no warranty" }
      ],
      createdAt: addDaysISO(today, -95),
      updatedAt: addDaysISO(today, -95)
    },
    {
      id: "prod-sony-xm5",
      name: "Sony WH-1000XM5 Headphones",
      category: "Audio",
      brand: "Sony",
      model: "WH-1000XM5 \xB7 Black",
      serialNumber: "SNY-5092841",
      purchasePrice: 112e3,
      currency: "LKR",
      purchaseDate: addDaysISO(today, -383),
      sellerName: "Metropolitan",
      sellerLocation: "Colombo 02 \xB7 Braybrooke Place",
      sellerContact: "+94 11 470 0200",
      notes: "Warranty has ended; original receipt and service record kept for reference.",
      ownershipStatus: "active",
      warrantyAvailability: "yes",
      warranties: [
        {
          id: "war-xm5-1",
          warrantyType: "manufacturer",
          provider: "Sony Authorised Care",
          startDate: addDaysISO(today, -383),
          durationMonths: 12,
          expiryDate: addDaysISO(today, -18),
          coverageNotes: "1-year limited manufacturer warranty.",
          confirmed: true
        }
      ],
      documents: [
        {
          id: "doc-xm5-1",
          kind: "receipt",
          name: "sony_xm5_receipt.pdf",
          mimeType: "application/pdf",
          sizeBytes: 295e3,
          uploadedAt: addDaysISO(today, -383)
        }
      ],
      serviceHistory: [
        {
          id: "srv-xm5-1",
          serviceDate: addDaysISO(today, -62),
          serviceCenter: "Metropolitan Care Centre",
          issueDescription: "Left earcup hinge noise during travel",
          outcome: "Replaced swivel clamp under warranty at no charge.",
          repairCost: 0
        }
      ],
      reminders: {
        days30: true,
        days7: true,
        onExpiry: false,
        inApp: true,
        email: false
      },
      activity: [
        { id: "act-xm5-1", date: addDaysISO(today, -383), message: "Registered Sony WH-1000XM5" },
        { id: "act-xm5-2", date: addDaysISO(today, -62), message: "Completed warranty repair for hinge clamp" }
      ],
      createdAt: addDaysISO(today, -383),
      updatedAt: addDaysISO(today, -62)
    },
    {
      id: "prod-bosch-drill",
      name: "Bosch Cordless Drill Kit",
      category: "Tools",
      brand: "Bosch",
      model: "GSB 18V-50",
      serialNumber: "BSH-88410",
      purchasePrice: 48500,
      currency: "LKR",
      purchaseDate: addDaysISO(today, -45),
      sellerName: "Hardware Central",
      sellerLocation: "Nugegoda",
      sellerContact: "+94 11 285 3319",
      notes: "Need to check printed card inside carry case to confirm warranty end date.",
      ownershipStatus: "active",
      warrantyAvailability: "unknown",
      warranties: [],
      documents: [
        {
          id: "doc-bsh-1",
          kind: "confirmation",
          name: "bosch_drill_order_slip.pdf",
          mimeType: "application/pdf",
          sizeBytes: 21e4,
          uploadedAt: addDaysISO(today, -45)
        }
      ],
      serviceHistory: [],
      reminders: {
        days30: false,
        days7: false,
        onExpiry: false,
        inApp: false,
        email: false
      },
      activity: [
        { id: "act-bsh-1", date: addDaysISO(today, -45), message: "Product added with unconfirmed warranty dates" }
      ],
      createdAt: addDaysISO(today, -45),
      updatedAt: addDaysISO(today, -45)
    }
  ];
}
