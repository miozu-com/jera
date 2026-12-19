<!--
  @component PageHeader

  A flexible page header with icon, title, description, stats, and action slots.
  Designed for data-heavy pages with search and filtering capabilities.

  @example Basic
  <PageHeader title="Dashboard" description="Overview of your system" />

  @example With icon and stats
  <PageHeader
    title="Team Members"
    description="Manage your workspace team"
    stats={[
      {label: "Members", value: 12},
      {label: "Active", value: 11, tone: "success"}
    ]}
  >
    {#snippet icon()}
      <Users size={20} />
    {/snippet}
  </PageHeader>

  @example A status word instead of a count
  <PageHeader
    title="Knowledge"
    stats={[
      {label: 'Brand', value: 'Active v3', tone: 'success'},
      {label: 'Sources', value: 12}
    ]}
  />

  `stats[].tone` colours the value (and icon): success base0B, warning base09,
  info base0D, error base08; omitted is neutral. `variant` is the older name
  for the same field and still works.

  @example Detail page with a back link
  <PageHeader
    size="compact"
    title={line.name}
    back={{href: '/workspace/acme/sourcing/', label: 'Lines'}}
  />

  @example Compact with a status line and a menu (a detail tab's head)
  <PageHeader size="compact" flush level={2} title="Ponchos December">
    {#snippet menu()}<Button variant="ghost" iconOnly aria-label="Shipment menu">⋯</Button>{/snippet}
    {#snippet status()}<StageMark step={1} tone="needs" decorative /> Photos to review · Asked Dec 13{/snippet}
  </PageHeader>

  `menu` sits on the title's line at its end (the title is cut with an
  ellipsis before it); `status` is one line under the title at body size
  (14/20, grey). `flush` drops the header's padding, fill and bottom line, for
  a head inside a page that has its own inset. `level` (1 to 4, default 1)
  sets the title's heading element: a detail tab inside a page that already
  has its h1 takes 2 or 3. The look does not change with the level.

  @example With actions and search
  <PageHeader title="Products">
    {#snippet actions()}
      <Button>Add Product</Button>
    {/snippet}
    {#snippet search()}
      <input placeholder="Search..." />
    {/snippet}
  </PageHeader>
-->
<script>
  let {
    title = '',
    description = '',
    stats = [],
    back = null,
    size = 'default',
    /** No padding, no fill, no bottom line: the page around it has its own inset (opt-in). */
    flush = false,
    /** The title's heading level, 1 to 4: 1 for the page, 2 to 4 for the head of a tab or pane inside a page that has its h1. */
    level = 1,
    class: className = '',
    icon,
    actions,
    search,
    filters,
    /** Snippet: one status line under the title (meant with size="compact"). */
    status,
    /** Snippet: a menu button at the end of the title's line (meant with size="compact"). */
    menu
  } = $props();

  const TONES = ['success', 'warning', 'info', 'error'];
  const tag = $derived(`h${[1, 2, 3, 4].includes(Number(level)) ? Number(level) : 1}`);
</script>

<header class="page-header page-header-{size} {className}" class:page-header-flush={flush} class:page-header-detail={!!(status || menu)}>
  {#if back?.href}
    <a class="header-back" href={back.href}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
      <span>{back.label ?? 'Back'}</span>
    </a>
  {/if}

  <div class="header-main">
    <div class="header-title-section">
      {#if icon}
        <div class="title-icon">
          {@render icon()}
        </div>
      {/if}
      <div class="title-text">
        {#if menu}
          <div class="title-line">
            <svelte:element this={tag} class="page-title">{title}</svelte:element>
            <div class="title-menu">{@render menu()}</div>
          </div>
        {:else}
          <svelte:element this={tag} class="page-title">{title}</svelte:element>
        {/if}
        {#if status}
          <div class="page-status">{@render status()}</div>
        {/if}
        {#if description}
          <p class="page-description">{description}</p>
        {/if}
      </div>
    </div>

    {#if stats.length > 0}
      <div class="header-stats">
        {#each stats as stat}
          {@const tone = TONES.includes(stat.tone ?? stat.variant) ? (stat.tone ?? stat.variant) : null}
          <div class="header-stat" data-tone={tone}>
            {#if stat.icon}
              <span class="stat-icon">
                {@render stat.icon()}
              </span>
            {/if}
            <span class="stat-label">{stat.label}</span>
            <span class="stat-value">
              {stat.value}
            </span>
          </div>
        {/each}
      </div>
    {/if}

    {#if actions}
      <div class="header-actions">
        {@render actions()}
      </div>
    {/if}
  </div>

  {#if search || filters}
    <div class="header-toolbar">
      {#if search}
        <div class="toolbar-search">
          {@render search()}
        </div>
      {/if}
      {#if filters}
        <div class="toolbar-filters">
          {@render filters()}
        </div>
      {/if}
    </div>
  {/if}
</header>

<style>
  .page-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
    padding: var(--space-12);
    background: var(--color-base00);
    border-bottom: 1px solid var(--color-base02);
  }

  .page-header-compact {
    padding: var(--space-8);
    gap: var(--space-6);
  }

  .page-header-flush {
    padding: 0;
    background: transparent;
    border-bottom: none;
  }

  .page-header-large {
    padding: var(--space-16);
    gap: var(--space-12);
  }

  /* Sits above the title on a detail page, so the title stays the first thing
     read. An <a>, not a button: back is navigation, and the browser's own
     affordances (middle-click, copy link) come free. */
  .header-back {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: var(--space-2);
    font-size: var(--text-xs);
    font-weight: var(--font-weight-medium);
    color: var(--color-base04);
    text-decoration: none;
    border-radius: var(--radius-default);
    transition: color var(--duration-fast) ease;
  }

  .header-back:hover {
    color: var(--color-base06);
  }

  .header-back:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }

  .header-main {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-12);
    flex-wrap: wrap;
  }

  .header-title-section {
    display: flex;
    align-items: flex-start;
    gap: var(--space-6);
    flex: 1;
    min-width: 0;
  }

  .title-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--space-20);
    height: var(--space-20);
    border-radius: var(--radius-lg);
    background: color-mix(in srgb, var(--color-base0D) 10%, transparent);
    color: var(--color-base0D);
    flex-shrink: 0;
  }

  /* Fills the title section, so a `menu` sits at the line's right end, not
     beside a short title (the title's own `margin-right: auto` needs the room). */
  .title-text {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }

  .page-title {
    margin: 0;
    font-size: var(--text-2xl);
    font-weight: var(--font-weight-semibold);
    color: var(--color-base06);
    line-height: 1.2;
  }

  .page-header-compact .page-title {
    font-size: var(--text-xl);
  }

  /* The compact head of a detail tab (a status or a menu given): 20/28, 600,
     the title tracking, 4px to the status. Headers without them keep their
     old 1.2 line. */
  .page-header-compact.page-header-detail .page-title {
    line-height: var(--line-xl, 1.75rem);
    letter-spacing: var(--tracking-title, -0.01em);
  }

  .page-header-compact.page-header-detail .title-text {
    gap: var(--gap-bind, 0.25rem);
  }

  .title-line {
    display: flex;
    align-items: center;
    gap: var(--gap-row, 0.5rem);
    min-width: 0;
  }

  .title-line .page-title {
    min-width: 0;
    margin-right: auto;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .title-menu {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .page-status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-bind, 0.25rem) var(--space-3, 0.375rem);
    min-width: 0;
    font-size: var(--text-sm);
    line-height: var(--line-sm, 1.25rem);
    color: var(--color-base04);
  }

  .page-header-large .page-title {
    font-size: var(--text-3xl);
  }

  .page-description {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--color-base04);
    line-height: 1.5;
  }

  .header-stats {
    display: flex;
    align-items: center;
    gap: var(--space-12);
    flex-shrink: 0;
  }

  .header-stat {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  .stat-icon {
    color: var(--color-base04);
  }

  .stat-label {
    font-size: var(--text-xs);
    font-weight: var(--font-weight-medium);
    color: var(--color-base04);
  }

  .stat-value {
    font-size: var(--text-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-base06);
  }

  /* One tone colours both the value and its icon. warning is base09 (orange),
     matching the counter/status warnings elsewhere in jera. */
  .header-stat[data-tone='success'] :is(.stat-value, .stat-icon) {
    color: var(--color-base0B);
  }

  .header-stat[data-tone='warning'] :is(.stat-value, .stat-icon) {
    color: var(--color-base09);
  }

  .header-stat[data-tone='info'] :is(.stat-value, .stat-icon) {
    color: var(--color-base0D);
  }

  .header-stat[data-tone='error'] :is(.stat-value, .stat-icon) {
    color: var(--color-base08);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: var(--space-6);
    flex-shrink: 0;
  }

  .header-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-8);
    padding: var(--space-6) var(--space-8);
    background: var(--color-base01);
    border-radius: var(--radius-lg);
  }

  .toolbar-search {
    flex: 1;
    min-width: 0;
    max-width: var(--page-header-search-max-width, 24rem);
  }

  .toolbar-filters {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  /* Responsive */
  @media (max-width: 768px) {
    /* One column, one line: a wrapping column container sizes its line to the
       widest item's max-content, so a long title with a `menu` (its title
       nowrap) pushed the head past a phone's pane (dash Supplier tab, 27 px
       at 390). Not wrapping, the line is the header's width and the title
       ends in its ellipsis. */
    .header-main {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
    }

    .header-stats {
      flex-wrap: wrap;
      gap: var(--space-8);
    }

    .header-actions {
      width: 100%;
      justify-content: flex-end;
    }

    .header-toolbar {
      flex-direction: column;
      align-items: stretch;
    }

    .toolbar-search {
      max-width: none;
    }
  }
</style>
