import React from 'react';
import { createRoot } from 'react-dom/client';
import { Image } from "antd";

const imageSelector = '.bg-image-item, div[style*="https://cdn.intra.42.fr/users/"]';
const processedImages = new WeakMap();
const App = ({url}) => {

	const handlePreview = (visible) => {
        if (visible) {
            document.querySelector('html').style.overflow = 'hidden';
        } else {
            document.querySelector('html').style.overflow = 'auto';
        }
    };

		return (
			<Image
				src={url}
				height='100%'
				width='100%'
				styles={{ root: { borderRadius: '50%', overflow: 'hidden' } }}
				style={{
					objectFit: 'cover',
				}}
				preview={{
					onOpenChange: (visible) => handlePreview(visible),
				}}
			/>
		);
	
};

const addPreview = (image) => {
  const match = /^url\(["']?(.*?)["']?\)$/.exec(image.style.backgroundImage);
  if (!match || !match[1]) return;
  try {
    const url = new URL(match[1], document.baseURI);
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (!image.classList.contains('bg-image-item') && !url.href.startsWith('https://cdn.intra.42.fr/users/')) return;
    const processed = processedImages.get(image);
    if (processed?.url === url.href) return;
    image.style.padding = '0';
    image.style.display = 'flex';
    const root = processed?.root || createRoot(image);
    processedImages.set(image, { url: url.href, root });
    root.render(<App url={url.href} />);
  } catch { /* Ignore invalid image URLs. */ }
};

const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.type === 'attributes') {
      if (mutation.target.matches(imageSelector)) addPreview(mutation.target);
      return;
    }
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType !== 1) return;
      if (node.matches(imageSelector)) addPreview(node);
      node.querySelectorAll(imageSelector).forEach(addPreview);
    });
  });
});
observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });

const images = document.querySelectorAll(imageSelector);
images.forEach(addPreview);
