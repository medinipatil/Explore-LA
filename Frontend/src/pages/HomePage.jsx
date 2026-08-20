import Navbar from "../components/Navbar/Navbar";
import BasicMap from "../leaflet/BasicMap";

function HomePage() {
    return (
        <>
            <Navbar />
            <BasicMap />
        </>
    );
}

export default HomePage;