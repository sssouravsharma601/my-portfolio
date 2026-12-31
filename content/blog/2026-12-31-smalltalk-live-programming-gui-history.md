---
title: "Smalltalk and the live system: overlapping windows, popup menus and live editing"
description: "A history of Smalltalk at Xerox PARC, the live-coding demo for Steve Jobs, and the ideas that reached modern GUIs and languages, from CHM and Wikipedia."
date: 2026-12-31
tags: [History, Inventions]
sources:
  - title: Introducing the Smalltalk Zoo, Computer History Museum
    url: https://computerhistory.org/blog/introducing-the-smalltalk-zoo/
  - title: Smalltalk, Wikipedia
    url: https://en.wikipedia.org/wiki/Smalltalk
aiAssisted: true
---

The museum says Python, Java, Ruby and Objective-C owe debts to ideas first developed in Smalltalk. The Computer History Museum's [introduction to its Smalltalk Zoo](https://computerhistory.org/blog/introducing-the-smalltalk-zoo/) and [Wikipedia's article on the language](https://en.wikipedia.org/wiki/Smalltalk) describe a system that combined a language, a development environment and a graphical interface, and that was built to be changed while it ran.

## What it was

The museum describes Smalltalk as developed by the Learning Research Group at Xerox PARC in the 1970s, led by Alan Kay, and made up of a programming language, a development environment and a graphical user interface running on PARC's Alto computer. It says Smalltalk pioneered overlapping windows, popup menus and paned browsers controlled by a mouse, and that these elements reached today's systems through the Macintosh and Windows. Wikipedia describes it as a purely object-oriented language created in the 1970s, originally intended for educational use, and says Alan Kay designed most of the early versions, Adele Goldberg wrote most of the documentation and Dan Ingalls implemented most of the early versions.

The museum adds that Kay's vision was for children to use it. It ties Smalltalk to his Dynabook, a tablet-like computer he mocked up, and says Kay saw computers as a personal dynamic medium, which meant users, and especially children, needed to be able to program their system.

## The live-coding demonstration

The museum recounts a demonstration for Steve Jobs and Apple engineers, who visited PARC in 1979, with Dan Ingalls among the demonstrators. In the most famous demo, it says, Ingalls changed the text selection behaviour from a solid black box with inverted text to an outline around the text by tweaking a few lines of code while the system was running, whereas most systems of the day required recompilation and reloading. Later, after Jobs observed that scrolling was jerky, Ingalls reorganised some code during a lunch break so that the window scrolled a pixel at a time instead of a line at a time, and demonstrated it, again with the system running.

Wikipedia states the same property as a general rule: unlike most other languages, Smalltalk code can be modified while the system is running, and live coding and applying fixes on the fly is a dominant methodology for Smalltalk and one of the main reasons for its productivity. It also says Smalltalk is purely object-oriented, with no primitive types, that all values are objects, and that objects communicate by passing messages. Smalltalk-80, it says, is a totally reflective system, with the classes and methods that define the system being objects as well.

## Versions along the way

The museum lists the sequence. Smalltalk-72 was the first version, the one the children used. Smalltalk-74 added a virtual memory system called OOZE, by Ted Kaehler, and a graphics routine called BitBLT, by Ingalls, which copied pixels from one memory location to another fast. The museum says this operation came to be known as blitting and is used today in places such as 2D video games. Smalltalk-76 changed the language design, adding inheritance and a compilable syntax with keyword-labelled parameters. Smalltalk-80 was the public version, with licences granted to Tektronix, DEC, Apple and HP, and a special issue of Byte Magazine in August 1981, which the museum says motivated Brad Cox to combine Smalltalk concepts with C to create Objective-C. In 1995 Ingalls rejoined Kay's group to produce Squeak, released as open source in 1996.

Wikipedia says Smalltalk influenced virtually all of the object-oriented languages that followed, naming Objective-C, Java, Python and Ruby among them, and that its environments were often the first to develop the model-view-controller pattern for user interface design. It also says the built-in debugging and object inspection tools set the standard for the integrated development environments that came after, starting with Lisp Machine environments.

## What this means for engineering teams

- **Fast feedback loops have a long history.** The demonstrations the museum describes made a change visible immediately. Teams that invest in hot reload, live editing or quick previews are working in that tradition, which is this post's reading rather than a claim in either source.
- **Interface patterns outlive their origin.** Per the museum, overlapping windows, popup menus and paned browsers came to the Macintosh and Windows from Smalltalk. Suggestion: when a pattern feels obvious, check where it came from before you replace it.
- **Costs can slow adoption.** Wikipedia says that from the late 1980s to the mid-1990s the two firms selling Smalltalk environments, ParcPlace Systems and Digitalk, struggled to take it mainstream because of its substantial memory needs, limited run-time performance and initial lack of connectivity to SQL-based database servers.
- **You can still try it.** The museum says its Smalltalk Zoo runs historical Smalltalk versions in a web browser, and that SqueakJS, an implementation of Squeak in JavaScript, runs most versions of Squeak there.

## Closing

Both sources describe how much of everyday computing Smalltalk shaped, from windowing interfaces to object-oriented languages. This post's reading is that the museum's account shows these ideas arriving together, in a system built for people who were meant to program their own tools.
