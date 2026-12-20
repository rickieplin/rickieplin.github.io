---
relatedNote: freedom-to-keep-building
illustration: studio
title: "OpenYak"
summary: "A desktop workspace for working with AI agents, keeping conversations, files, and activity in view."
role: "Contributor · architecture and interaction"
status: "Open source · v2 alpha"
stack: ["Electron", "React", "TypeScript", "Rust", "SQLite"]
tags: ["AI tools", "Human–AI collaboration", "Open source"]
order: 1
image: "/images/openyak.webp"
imageWidth: 1440
imageHeight: 960
imageAlt: "OpenYak desktop interface with an agent conversation beside a fictional demo release report."
links:
  - label: "Explore the source"
    url: "https://github.com/openyak/openyak"
---
An agent can write an answer, edit a file, ask for permission, and continue working. Following all of that requires more than a place to type the next prompt.

OpenYak is an open-source desktop workspace for Codex and Claude Code. It brings conversations, files, and agent activity into one interface. Projects and task history live locally, while the connected agent runtimes do the model work.

I contribute to the project with other developers. My work includes the v2 workspace rebuild, preserving agent events in the core, and interaction details around model settings and the sidebar.

## Organizing around the work

The v2 rebuild established a Project → Task → Chat structure. A project gives the work a place; tasks keep separate conversations organized within it. The same task can involve different agents without asking the user to rebuild their entire working context in another application.

That continuity has a specific limit. OpenYak can pass conversation context to an agent that has missed earlier turns. It does not transfer a provider's private internal state. Keeping that boundary clear matters: a familiar-looking conversation should not imply that two different runtimes remember exactly the same things.

The application separates the desktop interface from a Rust core that stores projects, tasks, messages, and events in SQLite. This gives the interface room to change while keeping a durable record of the work beneath it.

## Keeping what the agent actually sent

One contribution I focused on was the gap between what an agent reports and what an interface happens to display.

An agent's update can contain more than readable prose. Tool activity can include a proposed edit, structured input, output, or a file location. Other events may describe a plan, usage, or why a response stopped. If the application stores only the text it already knows how to render, information can disappear before the user ever has a chance to inspect it.

I changed the ACP integration to retain those updates in the core, including structured tool content and events outside an active reply. Permission requests carry the associated tool call, and completed messages retain the stop reason and reported usage. In-progress content is also saved during a response, reducing how much received work can be lost if the core exits.

The principle is simple: presentation can be selective; the underlying record should not discard information merely because today's interface has no place for it. That is a concrete foundation for making an agent's work easier to follow.

## Making the controls fit the capability

I also worked on the effort selector so its options and positions derive from what the agent advertises. The control previews a choice while dragging and sends the change on release. Bundled ACP adapters and desktop path handling helped address another practical detail: launching an application from the Dock is a different environment from launching a command in a terminal.

These are small interactions, but they affect whether the workspace behaves in a way the user can understand.

## Where the project stands

OpenYak v2 remains an alpha. The current project has native runtime hosts, file previews, and a shared browser developed across the team; ACP remains a compatibility path. My contributions described here are part of that larger, evolving project.

Local conversation storage does not mean offline model inference. Model availability and provider capabilities still depend on the connected runtime and account. OpenYak also does not promise to reproduce every private feature of the providers' desktop applications.

The question that keeps this work interesting to me is how to give people a clearer understanding of what an agent is doing, while preserving their ability to decide what happens next.
