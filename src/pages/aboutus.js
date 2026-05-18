import CenterDivider from "../components/divider";
import Navbar from '../components/Navbar';
import Candidatenavbar from "../components/candidatenavbar";
import Recruiternavbar from "../components/recruiternavbar";
import Companynavbar from "../components/companynavbar";
import Footer from "../components/footer";
import { useEffect } from "react";
import TrackUserHistory from "../components/trackuserhistory";
import { useLocation } from "react-router-dom";

function AboutUs() {
	const location = useLocation();

	useEffect(() => {
		window.scrollTo(0, 0);
		document.title = "About Us | Ritehyre"
	}
		, [])

	function handlenavbar() {
		const type = sessionStorage.getItem('type') || sessionStorage.getItem('role');
		if (type === 'candidate') {
			return <Candidatenavbar />
		}
		else if (type === 'recruiter') {
			return <Recruiternavbar />
		}
		else if (type === 'company') {
			return <Companynavbar />
		}
		else {
			return <Navbar />
		}
	}


	return (
		<>
			{handlenavbar()}
			<br />
			<h1 style={{ textAlign: 'center' }}>About Us</h1>
			<CenterDivider />
			<div className="long-paragraphs">
				<p>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam quis felis porta arcu venenatis consectetur. Maecenas sodales, arcu vitae sollicitudin tincidunt, massa quam tincidunt sapien, vitae posuere purus leo at metus. Suspendisse et nulla velit. Aliquam erat volutpat. Mauris in mauris ut leo elementum sagittis sit amet in ligula. Donec dolor metus, placerat a sem at, blandit sollicitudin tellus. Integer nec magna quis diam ultrices finibus. Vestibulum fringilla molestie nisl eu tincidunt. Praesent vulputate odio vehicula scelerisque tempor.

					Maecenas vulputate eros lacus, vel tincidunt tellus commodo sit amet. Vivamus nulla tortor, pretium eget sem nec, scelerisque ornare quam. Vestibulum condimentum augue interdum neque suscipit vestibulum. Proin tempor porta metus et iaculis. Nullam eleifend molestie leo, eu pellentesque sem cursus at. Nam eros nibh, gravida a arcu ac, gravida lobortis nunc. Cras id turpis sed risus vehicula elementum a sed tellus.

					Nam eget posuere magna. Nam porttitor, orci sed posuere tempor, ex tortor laoreet mi, in bibendum libero ligula id orci. Morbi augue tellus, auctor eget eleifend non, egestas non eros. Morbi blandit, augue sit amet fringilla varius, tortor lorem varius mauris, quis bibendum nunc turpis sit amet risus. Etiam eleifend lacus nec vulputate tincidunt. Phasellus vitae quam at eros pellentesque viverra et vitae ante. Aliquam sit amet molestie urna, eleifend imperdiet ipsum. Nam metus urna, pulvinar non tincidunt sit amet, feugiat vel dolor. Nullam sed blandit mi. Cras augue ipsum, volutpat ut ligula quis, mattis fermentum diam.

					Mauris dictum, neque a dignissim pulvinar, lectus neque mollis ante, vitae scelerisque massa mauris consectetur diam. Suspendisse mattis elit sed mattis blandit. Proin ac nunc neque. Nulla tortor tellus, semper ac purus id, ultricies maximus mi. Mauris facilisis nec arcu ac feugiat. Pellentesque luctus orci in libero aliquet vulputate. Vestibulum eget efficitur tellus. Maecenas eu dui quis leo placerat viverra ut at dui. Curabitur id arcu maximus, molestie dolor sed, consectetur nulla. Sed non diam quis mauris aliquam aliquam. Suspendisse potenti.

					Proin eu tincidunt turpis, fringilla fermentum augue. Suspendisse rutrum tristique erat at ultrices. Donec tristique odio non velit aliquam lacinia. Cras rutrum hendrerit velit a pellentesque. Curabitur in congue tortor, sit amet convallis tortor. Maecenas tempus sapien a ipsum congue posuere. Cras sit amet justo tempor, suscipit lorem vel, suscipit dui. Sed ultrices volutpat orci, sed pharetra urna fermentum ac.
				</p>
			</div>
			<Footer />
			<TrackUserHistory type={sessionStorage.getItem('type') || sessionStorage.getItem('role')} id={sessionStorage.getItem('id')} pathname={location.pathname} event='login' />
		</>
	)
}


export default AboutUs;
