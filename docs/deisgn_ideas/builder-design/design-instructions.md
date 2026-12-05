# Alpha Systems — α1 Project Builder Redesign Instructions

## 1. Design and Implementation Requirements

Refactor the existing α1 Project Builder without unnecessarily replacing its established components, content, branding or design system.

Maintain the existing dark blue backgrounds, electric-blue and green accents, typography, schematic illustrations, rounded cards, bordered sections and thin-line progress navigation.

The experience should resemble a modern engineering discovery and blueprint-building environment. Avoid cartoonish illustrations, excessive illumination, unnecessary animations and oversized controls.

The customer's experience must remain simple. Customers should select options while the system automatically constructs the corresponding visual representation, without requiring them to understand system architecture or manually construct diagrams.

Before implementation, inspect the existing project builder and inventory all nine purpose categories, their questions, selectable properties and conditional behaviors. Preserve existing functionality unless explicitly instructed otherwise.

## 2. Project Builder Navigation

Expand the existing selection process into four stages:

1. **Purpose**
2. **Project Discovery**
3. **Timeline and Investment**
4. **Resources and Special Requirements**

Following these four stages, present the generated project blueprint for review, followed by the existing Connect and Export process.

Retain the existing thin-line progress navigation. Maintain the selected purpose's animated SVG schematic throughout the subsequent stages.

## 3. Stage One — Purpose

Preserve the existing nine-category selection grid:

- Integrate AI Solutions
- Build a New Product or Application
- Improve or Extend Existing Software and Systems
- Automate Tasks and Workflows
- Implement Business Intelligence and Analytics
- Build and Prototype Hardware, Embedded and IoT Solutions
- Conduct Research, Audits and Evaluations
- Technical Consulting and Engineering Support
- Discover AI Opportunities

Refine the existing cards rather than replace them.

- Position the existing icon and its rounded-square container immediately to the left of the card title.
- Include a persistent circular radio selection indicator.
- Apply subtle background illumination, border highlighting and depth to selected cards.
- Maintain consistent card dimensions, spacing and responsive behavior.
- Preserve the existing headings and descriptions.

Selecting a purpose must update the animated SVG schematic in the header to represent that particular engineering direction.

Preserve the curved trajectory, single glowing energy pulse, angled schematic annotations, dotted checkpoints and expanding radial activation effects established in the existing designs.

## 4. Stage Two — Project Discovery

### 4.1 Page Layout

Remove the permanent "Your project so far" summary card from the main page layout.

Each discovery question must occupy its own full-width card within the centered content area, respecting the existing page margins.

Each section must include:

- A representative icon inside a rounded-square container.
- A clearly identifiable heading.
- A concise supporting description where necessary.
- Consistently styled selection components.
- Appropriate visual separation between sections.
- Optional contextual controls where applicable.

Display all relevant selection options without requiring customers to select "Show more" or "Show fewer."

### 4.2 Industry

Place the industry selection first on the Project Discovery page.

Use a searchable industry dropdown with an additional option for specifying an unlisted industry. The selected industry should provide context for the project blueprint and final document.

### 4.3 Purpose-Specific Discovery

Preserve and enhance the existing discovery questions associated with each of the nine purpose categories.

For example, Integrate AI Solutions includes questions such as:

- What would you like to integrate AI into?
- What would you like AI to do?

Each selectable option must include a recognizable icon, a clear label and a visible selection indicator.

Use checkbox-style selections where multiple options are permitted and radio selections where only one option is appropriate.

Maintain a clean, consistent arrangement instead of randomly sized text buttons.

### 4.4 Guidance and Additional Information

Guidance and confidentiality preferences must remain independent of technical selections.

- Requesting guidance must never deselect existing options.
- Preferring private discussion must never erase existing selections.
- Other — Specify must support additional custom information without deselecting predefined options.
- Not Applicable must only be used when explicitly excluding an entire applicable section is meaningful.

Place these controls in a separate area beneath the primary selections. Use appropriate checkboxes, radio controls or expandable text fields.

### 4.5 Tell Us Your Design Idea

Create a separate, full-width card titled "Tell us your design idea."

Provide an expandable multiline text area with approximately five visible lines initially. Allow customers to resize the field and describe their ideas, objectives or additional requirements.

Represent this information within the visual blueprint using an identifiable concept, document or idea icon.

Preserve the customer's original description in the written project blueprint.

## 5. Engineering Entity Catalog

Every selectable property across all nine purpose categories must have a structured definition.

Do not treat selectable options as simple text strings. Establish a reusable, centralized catalog containing the following properties:

| Property | Requirement |
|---|---|
| Identifier | Unique, stable entity identifier |
| Purpose | Associated project purpose |
| Section | Associated discovery or parameter section |
| Label | Customer-facing selection name |
| Definition | One or two sentences explaining the property |
| Icon | Associated SVG icon or approved icon-library reference |
| Associated components | Commonly related technical or functional components |
| Relationships | Relevant connections to other entities |
| Visualization | Appropriate node, symbol, diagram or group representation |
| Document content | Professionally written explanation for the final document |

For example:

**Administrative Tasks**

Definition: Routine organizational activities involving document preparation, scheduling, spreadsheet management, internal communications and administrative information processing.

Associated iconography: Documents, spreadsheets, calendars and workflow symbols.

**Web Application**

Definition: A browser-accessible software application that provides interactive functionality through user interfaces, application logic, connected services and data processing.

Associated iconography: Browser window, server, database, application services and hosting infrastructure.

**Customer Service**

Definition: Activities involving customer communications, inquiries, support requests, service delivery and issue resolution.

Associated iconography: Telephone, messaging, email and web-based communication.

Apply this level of definition to every existing selectable property, not just the examples provided.

Use established icon libraries such as Lucide, Iconify and appropriate architectural symbol collections. Create custom SVG representations where necessary.

Associated components must be identified as potential engineering considerations rather than confirmed requirements unless explicitly established by the customer's selections.

## 6. Live Project Blueprint Sheet

Replace the existing "Your project so far" text summary with a reusable, interactive blueprint sheet.

The sheet must:

- Open automatically when entering Project Discovery.
- Slide out from the right side on desktop.
- Use an expandable bottom sheet on mobile.
- Allow customers to continue making selections while viewing the blueprint.
- Provide prominent open, close and expand controls above the main discovery cards.
- Preserve its contents and state throughout subsequent stages.
- Update automatically whenever a selection is added, removed or modified.

The visualization must use a combination of n8n-inspired nodes, React Flow components and Alpha Systems' established schematic design language.

Include recognizable icons, circular connection ports, grouped containers, labeled relationships, animated signal paths and appropriate technical annotations.

Organize the visualization into major sections and subordinate components. Use horizontal connections within sections and vertical connections between related sections.

The result should resemble an interconnected engineering infographic rather than a collection of disconnected rectangular nodes.

Automatically position and connect relevant components. Customers may optionally drag, rearrange, zoom or inspect the visualization, but these interactions must not be required to complete the builder.

## 7. Stage Three — Timeline and Investment

Create two full-width, clearly separated configuration sections.

### 7.1 Timeline

Implement interactive temporal controls supporting:

- Preferred project start.
- Desired project duration.
- Optional target completion date.
- Flexible or undecided scheduling preferences.

Use a draggable slider with individual rectangular timeline segments positioned beneath it.

The segments must progressively illuminate using a blue-to-cyan or blue-to-green gradient. As the slider moves forward or backward, the corresponding segments should illuminate or dim with smooth transitions.

Include readable time labels, numerical feedback and an appropriate date selector.

Ensure start dates, duration and completion dates remain logically consistent. Identify conflicting preferences without silently changing them.

### 7.2 Investment

Preserve the existing investment ranges and enhance their presentation using selectable range controls or an appropriately segmented slider.

Provide independent options for customers who have not determined their investment or prefer to discuss it privately.

The customer's timeline and investment selections must appear within the planning section of the live blueprint.

Do not present customer preferences as confirmed engineering estimates, quoted prices or guaranteed delivery schedules.

## 8. Stage Four — Resources and Special Requirements

### 8.1 Available Resources

Present the existing purpose-specific resources using full-width sections containing icon-based selectable components.

Examples include existing applications, data sources, documentation, engineering teams, existing AI models and infrastructure.

Each resource must have its own definition, iconography and applicable associations.

Represent selected resources as supporting components within the live blueprint.

### 8.2 Special Requirements

Present the existing purpose-specific special requirements using the same selection design.

Examples include data privacy, security, technology compatibility, human approval, offline operation and regulatory considerations.

Where appropriate, visualize these requirements as architectural boundaries, verification checkpoints, annotations or associated constraints.

Provide independent guidance, confidentiality and additional-information controls without interfering with existing selections.

## 9. Project Blueprint Visualization

Replace the existing simplistic React Flow diagram with a professionally composed engineering infographic.

Retain React Flow as the interactive visualization foundation, but implement richer custom nodes, grouped sections, appropriate iconography, connection handles and hierarchical layouts.

The completed blueprint must organize information into four major areas:

1. Project purpose and overall concept.
2. Discovery selections, systems and desired capabilities.
3. Timeline and investment preferences.
4. Available resources and special requirements.

These areas must contain relevant subordinate components, associated symbols and meaningful connections.

Use appropriate visual representations, including architecture diagrams, flowcharts, schematic illustrations, component hierarchies, timelines and charts where applicable.

Do not force every section to use the same diagram structure. Select the representation appropriate to the information being communicated.

## 10. Strict PDF Document Output Requirements

The final downloadable deliverable shall be titled **α1 Project Blueprint**.

The document must contain the following three parts, in the specified order.

### Part I — Branded Cover Page

The first page must always be a dedicated, professionally designed cover sheet containing:

- Alpha Systems logo and branding.
- Document title.
- Selected project purpose.
- Relevant project information.
- Category-specific SVG schematic.
- Company website and approved contact information.
- A functional, scannable QR code directing customers to an approved Alpha Systems contact or consultation destination.

Use the established Alpha Systems visual identity and engineering design language.

Do not place detailed requirements or lengthy technical explanations on the cover.

### Part II — Visual Engineering Blueprint

Beginning on page two, present the completed architectural and infographic representations.

Allow this section to continue onto additional pages when necessary. Do not compress complex diagrams into unreadable layouts.

Include:

- Clearly numbered and titled sections.
- SVG symbols and architectural iconography.
- Major and subordinate component groupings.
- Relevant technical annotations.
- Meaningful relationships and connecting paths.
- Timeline and investment visualizations.
- Supporting resources and requirements.

The document must contain professionally composed, high-resolution vector diagrams, not screenshots of the interactive editor.

Do not include editor controls, navigation buttons, unnecessary canvas elements or interaction instructions in the exported diagrams.

### Part III — Written Project Explanation

Following the visual blueprint, provide a formally written and professionally formatted explanation of the complete project.

Organize the content using numbered sections and subsections corresponding to the visual architecture.

Every selected property must include:

- Its selected label.
- Its associated SVG icon.
- Its definition.
- Relevant contextual explanation.
- Associated engineering considerations, where applicable.

Use properly formatted headings, descriptive paragraphs, structured lists, section dividers and the established Alpha Systems colors.

Include the customer's original project description, selected industry, timeline, investment preferences, available resources and special requirements.

Preserve custom entries exactly as submitted, without inventing definitions or attributing unconfirmed requirements to the customer.

The written explanation must remain consistent with the visual blueprint.

## 11. Data Consistency and Validation

Maintain a single shared project model that supplies the discovery interface, live blueprint, final visual architecture and written document.

Enforce the following rules:

- Every selected property must have a corresponding catalog definition and icon.
- Every selected property must be represented in the final document.
- Removing a selection must update all corresponding representations.
- Guidance and privacy preferences must never erase technical selections.
- Associated components must be distinguished from confirmed customer requirements.
- Missing information must not be fabricated.
- Visual diagrams and written explanations must remain synchronized.
- All pages and controls must support desktop, tablet and mobile layouts.
- Animations must support pausing and reduced-motion preferences.
- The generated PDF must be checked for clipped content, missing icons, unreadable diagrams, incorrect pagination and nonfunctional QR codes.

Retain the Connect and Export process so customers can provide their contact information and receive their completed α1 Project Blueprint.

The finished experience should make customers feel that they have progressively constructed a meaningful engineering concept and received a professionally prepared blueprint that can support their initial engineering consultation.