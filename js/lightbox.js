// enlarge past-build images
const builds = document.querySelectorAll(".build");
const lightBox = document.querySelector(".lightbox");
const closeBtn = document.querySelector(".close-btn");
const ltBoxContent = document.querySelector(".lightbox-content");
const ltBoxPicture = document.querySelector(".lightbox-picture");
const ltBoxCaption = document.querySelector(".lightbox-caption");
const ltBoxTitle = document.querySelector(".lightbox-title");
const ltBoxPara = document.querySelector(".lightbox-para");

function openLightBox(build) {
    const picture = build.querySelector("picture");
    const captionTitle = build.dataset.title;
    const captionText = build.dataset.caption;

    ltBoxPicture.replaceChildren(preparePicture(picture));

    if (ltBoxCaption) {
        ltBoxTitle.innerText = captionTitle || "";
        ltBoxPara.innerText = captionText || "";
    }

    lightBox.showModal();
    lightBox.scrollTop = 0;
}

function preparePicture(picture) {
    const clonedPicture = picture.cloneNode(true);
    const lightBoxSizes = "min(80vw, 58rem)";
    const pictureSources = clonedPicture.querySelectorAll("source");
    const pictureImage = clonedPicture.querySelector("img");

    pictureSources.forEach((source) => {
        source.setAttribute("sizes", lightBoxSizes)
    });
    pictureImage.setAttribute("sizes", lightBoxSizes);
    pictureImage.setAttribute("loading", "eager");

    return clonedPicture;
}

function closeLightBox() {
    lightBox.close();
}

builds.forEach((build) => {
    build.addEventListener("click", () => {
        openLightBox(build);
    });

    build.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            build.click();
        }
    });
});

closeBtn.addEventListener("click", closeLightBox);

lightBox.addEventListener("click", (e) => {
    if (e.target === lightBox) {
        closeLightBox();
    }
});
