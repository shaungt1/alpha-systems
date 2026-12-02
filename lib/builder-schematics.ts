export const schematics: Record<string, { path: string; labels: [string, string, string] }> = {
  "ai-integration": {
    path: "M108 79h90v70h-90z M119 90h68v48h-68z M130 101h46v26h-46z M198 96h34m-34 36h34 M75 96h33m-33 36h33 M135 64v15m18-15v15m18-15v15 M135 149v15m18-15v15m18-15v15",
    labels: ["Existing system", "Intelligence module", "Connected services"],
  },
  "new-product": {
    path: "M85 89l68-25 68 25-68 25z M85 112l68 25 68-25 M85 135l68 25 68-25 M85 89v46m136-46v46 M119 77l67 25m-67 0 67-25 M153 114v46",
    labels: ["User interface", "Application stack", "Services and data"],
  },
  modernize: {
    path: "M84 76h117v78H84z M84 94h117 M97 84h4m6 0h4m6 0h4 M101 108h49v28h-49z M165 107h56v34h-56z M179 107v-13m14 47v13 M221 124h15",
    labels: ["Existing platform", "Expansion module", "Extended capability"],
  },
  automation: {
    path: "M153 73l9 14 17 2 2 15 13 10-7 15-16 3-9 14-17 0-9-14-16-3-7-15 13-10 2-15 17-2z M174 114a21 21 0 1 1-42 0 21 21 0 1 1 42 0z M76 114h37m81 0h36 M99 94v40m109-40v40",
    labels: ["Trigger", "Process orchestration", "Action and feedback"],
  },
  intelligence: {
    path: "M88 74h130v80H88z M104 136h98m-98 0V91 M114 127l20-16 17 6 20-21 23-9 M115 137v-10m19 10v-26m17 26v-20m20 20V96m23 41V87",
    labels: ["Source data", "Analytical processor", "Metrics and insights"],
  },
  hardware: {
    path: "M83 98l20-17h96l23 17v35l-23 16h-96l-20-16z M110 81v68m89-68v68 M126 94h57v42h-57z M169 115a14 14 0 1 1-28 0 14 14 0 1 1 28 0z M73 107h10m-10 17h10m139-17h11m-11 17h11",
    labels: ["Sensor input", "Embedded assembly", "Device interface"],
  },
  research: {
    path: "M99 79h43v29H99z M99 123h43v29H99z M166 95h48v42h-48z M142 93h12v23h12 M142 137h12v-21m25 0 8 8 15-17 M109 89h22m-22 8h16m-16 36h22m-22 8h16",
    labels: ["Evidence sources", "Evaluation criteria", "Verified findings"],
  },
  consulting: {
    path: "M83 90h48v38H83z M175 90h48v38h-48z M96 137h22m69 0h22 M107 128v9m91-9v9 M131 109h44 M153 109v42 M136 151h34 M94 104l7 7-7 7m93-14 7 7-7 7",
    labels: ["Project stakeholders", "Shared design", "Engineering delivery"],
  },
  opportunities: {
    path: "M153 114m-43 0a43 43 0 1 0 86 0a43 43 0 1 0-86 0 M153 114m-27 0a27 27 0 1 0 54 0a27 27 0 1 0-54 0 M153 67v94m-47-47h94 M153 114l41-39 M153 114l-28-23m28 23 25 23",
    labels: ["Business context", "Opportunity scan", "Candidate use cases"],
  },
}
