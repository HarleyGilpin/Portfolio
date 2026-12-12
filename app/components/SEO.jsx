import React from 'react';

const SEO = ({ title, description, keywords, name, type, url, image, publishedTime, modifiedTime }) => {
    return (
        <>
            <title>{`${title} | Harley Gilpin`}</title>
            <meta name='description' content={description} />
            <meta name='keywords' content={keywords} />
            {url && <link rel="canonical" href={url} />}

            { /* Facebook tags */}
            <meta property="og:type" content={type || 'website'} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            {url && <meta property="og:url" content={url} />}
            {image && <meta property="og:image" content={image} />}
            {publishedTime && <meta property="article:published_time" content={publishedTime} />}
            {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

            { /* Twitter tags */}
            <meta name="twitter:creator" content={name || 'Harley Gilpin'} />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            {image && <meta name="twitter:image" content={image} />}
        </>
    );
};

export default SEO;
