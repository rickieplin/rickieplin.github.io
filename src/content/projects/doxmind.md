---
relatedNote: where-your-data-goes
illustration: pen
title: "doXmind"
summary: "A local Markdown editor exploring how comfortable block editing can coexist with lasting ownership of your files."
role: "Contributor · desktop runtime and editor"
status: "Open source · macOS release available"
stack: ["Next.js", "React", "TypeScript", "Electron", "Markdown"]
tags: ["Writing tools", "Local files", "Interaction design"]
order: 2
image: "/images/doxmind.webp"
imageWidth: 1600
imageHeight: 1000
imageAlt: "doXmind workspace with a file sidebar and a Markdown document open in the block editor."
links:
  - label: "Visit doXmind"
    url: "https://doxmind.com/"
  - label: "Explore the source"
    url: "https://github.com/doXmind/doXmind"
  - label: "Download for macOS"
    url: "https://github.com/doXmind/releases/releases/latest"
---
A document can outlive the application used to write it. I want the editing experience to respect that possibility from the beginning.

doXmind is a fully local, Markdown-native editor. A page is one ordinary Markdown file on disk. The editor adds block interactions, navigation, and local links around that file, while the file remains the document itself.

I contribute to doXmind with other developers. My work includes the transition to an Electron-only Markdown workspace and improvements to source-backed block editing. The current application is a focused local writing tool; built-in AI and cloud collaboration are outside its product boundary.

## One file, one source of truth

The central design choice is that Markdown is the editor state. Blocks describe spans of that source. Editing, splitting, moving, or changing a block changes the Markdown itself, rather than maintaining a separate rich-text document that has to be exported later.

This choice makes file ownership more concrete. You can open a page in another text editor. A heading is a Markdown heading, a task is a Markdown task, and a code block remains a fenced code block. There is no companion document file required to reconstruct what you wrote.

It also creates constraints. The editor cannot assume every piece of Markdown fits a visual control. Syntax without a dedicated block stays available as raw source. Preserving those unfamiliar parts is important: opening a file in a friendlier interface should not silently simplify it.

## Comfortable editing without a second document

My work on block editing included semantic inline editing, operations across multiple blocks, direct manipulation controls, and Find behavior mapped back to source positions.

Moving a group of blocks sounds like a small feature until headings and nested lists are involved. The action needs to make sense in the visible document while preserving a coherent structure in the underlying text. Selection and caret placement also need to survive the change, or the next keystroke can arrive somewhere the writer did not expect.

This is the part of editor work I find most interesting: making the interaction feel immediate while keeping an exact account of what it changes. The implementation includes tests and desktop interaction checks around those contracts. That is engineering evidence for specific behavior, rather than a claim that every editing edge case is solved.

## A smaller desktop runtime

I also contributed to the Electron-only workspace, alongside a co-author. The packaged application runs file commands inside its desktop process. It does not need to start or bundle a separate server just to open and save a local page.

The current architecture is a Next.js interface and block editor, connected through Electron to Node file commands. Optional browser-development and command-line tooling exist separately. Keeping those paths distinct helps make the installed desktop application's responsibilities easier to understand.

## Keeping the boundary useful

The project supports ordinary Markdown pages, local links, daily notes, and local image references. Its public release channel provides a macOS build for Apple silicon.

It deliberately leaves accounts, cloud sync, real-time collaboration, and built-in AI outside the application. It also treats non-Markdown documents as attachments rather than promising a full office suite. The aim is a useful subset with a clear file contract, rather than parity with every larger knowledge tool.

For me, doXmind is a practical exploration of a question that also appears in [my writing about choice](/notes/freedom-to-keep-building/): can a tool make work easier today while leaving people free to take that work somewhere else tomorrow?
