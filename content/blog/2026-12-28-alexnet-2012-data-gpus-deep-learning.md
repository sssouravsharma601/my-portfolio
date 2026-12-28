---
title: "AlexNet in 2012: how data, GPUs and a home computer kick-started deep learning"
description: "A history of AlexNet, from earlier neural networks and ImageNet to two GPUs and the 2012 contest result, drawing on the Computer History Museum and Wikipedia."
date: 2026-12-28
tags: [History, AI]
sources:
  - title: CHM Releases AlexNet Source Code, Computer History Museum
    url: https://computerhistory.org/blog/chm-releases-alexnet-source-code/
  - title: AlexNet, Wikipedia
    url: https://en.wikipedia.org/wiki/AlexNet
aiAssisted: true
---

The Computer History Museum says AlexNet, a convolutional network, kick-started today's prevailing approach to AI in 2012. The Computer History Museum's [blog post on releasing its source code](https://computerhistory.org/blog/chm-releases-alexnet-source-code/) and [Wikipedia's article](https://en.wikipedia.org/wiki/AlexNet) together give a clear picture of why that moment happened when it did, and what the system actually was.

## What happened

The museum says AlexNet was created in 2012 by then University of Toronto graduate students Alex Krizhevsky and Ilya Sutskever and their faculty advisor Geoffrey Hinton, to recognise the contents of photographic images. Wikipedia says the team entered it in the ImageNet Large Scale Visual Recognition Challenge on 30 September 2012 as SuperVision, and that it reached a top-5 error rate of 15.3%, more than 10.8 percentage points better than the runner-up. According to Wikipedia, the model contained 60 million parameters and 650,000 neurons, and the original paper's primary result was that depth was essential to its performance.

The museum describes the paper's reception: veteran computer vision researchers were not convinced at first, but Yann LeCun, who was at the October 2012 conference in Florence where Krizhevsky presented it, pronounced it a turning point for AI. The museum adds that before AlexNet almost none of the leading computer vision papers used neural networks, and afterwards almost all did. Wikipedia quotes LeCun calling it "an unequivocal turning point in the history of computer vision".

## Why it happened then

The museum's account is that neural networks needed two developments from outside AI. The first was far larger training datasets, made possible by the web. The second was enough computation, in the form of GPUs. It says AlexNet brought deep neural networks, big datasets and GPU compute together for the first time.

On data, the museum says ImageNet was led by Stanford professor Fei-Fei Li, who envisioned a dataset of images covering every noun in English, classified using a WordNet taxonomy and labelled by crowdsourced workers on Amazon's Mechanical Turk. Wikipedia says the dataset ultimately held over 14 million labelled images across 22,000 categories. On compute, the museum says NVIDIA made GPUs more programmable for uses beyond 3D graphics in the 2000s, especially with its CUDA programming system, released in 2007. Earlier GPU-trained networks existed: the museum mentions DanNet, a convolutional network that won four image recognition contests in 2011, and Wikipedia dates the Cireșan group's four wins between 15 May 2011 and 10 September 2012. Both sources say Krizhevsky's own earlier code, cuda-convnet, trained small networks on the CIFAR-10 dataset.

Earlier work set the stage too. The museum notes that simple networks with one layer of adaptive weights were built in the late 1950s, most notably by Frank Rosenblatt, and were found to have limitations. By the early 1970s neural networks had largely been rejected by AI researchers, and in the 1980s backpropagation, rediscovered by Hinton, Rumelhart and Williams, showed that multilayer networks could learn multiple layers of features. Wikipedia says that between 1990 and 2010 neural networks were not better than other machine learning methods, and that much of the progress in computer vision came from hand-engineered features such as SIFT.

## What it actually was

Wikipedia describes eight layers: five convolutional layers, some followed by max-pooling, and three fully connected layers. It used the ReLU activation function, which Wikipedia says trained better than tanh and sigmoid, along with dropout. The network, except the last layer, was split across two GPUs because it did not fit the memory of a single 3GB Nvidia GTX 580. Training took five to six days over 90 epochs on the 1.2-million-image training set. Both sources say the work was done on a computer with two NVIDIA cards in Krizhevsky's bedroom at his parents' house.

Wikipedia also notes that the 2012 contest entry was an ensemble of seven AlexNets, five of the base design and two variants with an extra convolutional layer. This post's reading is that "AlexNet" can therefore mean a family of related models. The museum makes a related point about the code: there have been many versions over the years, and many repositories named "AlexNet" on GitHub are recreations from the paper rather than the original. It says it worked with Google, which owned the rights through its acquisition of DNNresearch, for five years to negotiate the release, and says Google's team also helped identify which version to release.

## What this means for engineering teams

- **Suggestion: look for convergences.** On the museum's account, AlexNet brought together deep neural networks, big datasets and GPU compute. Teams planning AI work could ask which of those three constraints binds them now.
- **Hardware access shaped the design.** Wikipedia says the network was split across two GPUs because it did not fit in one. This post's view is that memory limits still shape model design today.
- **Suggestion: be exact about which artefact you mean.** The museum's warning about recreations is a reminder to cite a specific version, repository or checkpoint, not a name.
- **Data work matters.** The museum describes the effort to build ImageNet and label it with crowdsourced workers, and says the contest's best systems made only marginal improvements in its first two years before 2012.

## Closing

Both sources describe earlier work on neural networks, convolutional networks and GPU training. As the museum frames it, AlexNet brought those elements together for the first time. The result was a clear, measurable gap over the runner-up, which is the kind of evidence that, in this post's view, can change what a research field does next.
