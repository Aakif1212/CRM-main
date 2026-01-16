
export default function VideoSection() {


    return (
        <div id="video-section" className="relative w-full h-[80vh] overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center bg-black">
                <video className="w-full h-full object-cover" controls  >
                    <source src="/videos/property-video.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            </div>
        </div>
    )
}
