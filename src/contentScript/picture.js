import React from 'react';
import ReactDOM from 'react-dom';
import { Image } from "antd";

const images = document.querySelectorAll('.bg-image-item');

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
				style={{
					objectFit: 'cover',
					borderRadius: '50%',
					overflow: 'hidden',
				}}
				preview={{
					onVisibleChange: (visible) => handlePreview(visible),
				}}
			/>
		);
	
};

images.forEach((image) => {
  const match = /^url\(["']?(.*?)["']?\)$/.exec(image.style.backgroundImage);
  if (!match || !match[1]) return;
  try {
    const url = new URL(match[1], document.baseURI);
    if (!['http:', 'https:'].includes(url.protocol)) return;
    image.style.padding = '0';
    image.style.display = 'flex';
    ReactDOM.render(<App url={url.href} />, image);
  } catch { /* Ignore invalid image URLs. */ }
});
