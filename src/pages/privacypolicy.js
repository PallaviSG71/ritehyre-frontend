/**
 * PrivacyPolicy Page
 * Displays the platform's privacy policy document.
 * Accessible by all user types with appropriate navigation bar.
 * Static content page with placeholder privacy policy text.
 */
import Navbar from "../components/Navbar";
import Candidatenavbar from "../components/candidatenavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import CenterDivider from "../components/divider";
import Footer from "../components/footer";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import TrackUserHistory from "../components/trackuserhistory";

function PrivacyPolicy() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      {sessionStorage.type === "candidate" ? (
        <Candidatenavbar />
      ) : sessionStorage.type === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? (
          <RecruiterMemberNavbar />
        ) : (
          <Recruiternavbar />
        )
      ) : sessionStorage.type === "company" ? (
        sessionStorage.getItem('companyusertype') === 'member' ? (
          <CompanyMemberNavbar />
        ) : (
          <Companynavbar />
        )
      ) : (
        <Navbar />
      )}
      <h1 style={{ textAlign: "center" }}>Privacy Policy</h1>
      <CenterDivider />
      <div className="long-paragraphs">
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus non
          sem tincidunt, interdum urna eget, varius est. Aenean placerat, odio
          quis pellentesque volutpat, risus dui porta justo, sed dictum ex odio
          quis leo. Praesent commodo tellus dolor, sed vehicula nibh pharetra
          ut. Nunc at tristique tellus. Ut bibendum velit in leo suscipit, et
          consequat ex lacinia. Duis sapien tortor, cursus id dolor non,
          hendrerit pharetra risus. Aliquam scelerisque metus est, vel dignissim
          velit sollicitudin sit amet. Fusce sollicitudin eleifend nunc sit amet
          dapibus. Etiam molestie dolor vitae leo aliquam aliquam. Cras posuere
          efficitur nunc, a sodales velit commodo ac. Vestibulum blandit neque a
          scelerisque pretium. Sed feugiat sed ex ac imperdiet. Praesent eget
          vehicula tortor, eget tincidunt massa. Cras efficitur volutpat ligula
          at faucibus. Maecenas suscipit dolor ante, eget gravida elit vehicula
          vitae. Quisque tempus, nisl ac viverra scelerisque, nisl mi
          sollicitudin risus, eget pharetra felis sem ut odio. Cras in ornare
          orci, pretium vehicula nunc. Aenean nec massa et arcu ullamcorper
          congue non at ante. In eu nisi ullamcorper, mollis leo non, blandit
          est. Sed et mi tempus, vulputate risus non, consequat felis.
          Pellentesque suscipit ligula id metus vestibulum convallis. Mauris
          sagittis nunc nisi, et fringilla nibh sollicitudin elementum. Aenean
          fringilla sit amet lorem eget dictum. Nulla sed efficitur dolor. Donec
          facilisis justo ante, quis fringilla ipsum pretium ac. Nunc vestibulum
          turpis purus, eget vulputate velit vulputate iaculis. Suspendisse
          dictum ligula metus, et consectetur massa suscipit vel. Praesent at
          mattis ipsum. Nullam gravida dolor ac tortor scelerisque finibus sit
          amet ac leo. Mauris ex justo, bibendum quis libero id, tristique
          congue enim. Aliquam interdum est sed maximus vestibulum. Vestibulum
          et ipsum tincidunt, vestibulum tortor vitae, feugiat neque. Fusce
          volutpat, est quis fermentum tempor, sem felis posuere mauris, quis
          ullamcorper magna sem a risus. In id ligula sit amet nisi finibus
          pretium eget vitae odio. Etiam ullamcorper magna eu tortor vehicula,
          eu blandit enim faucibus. Interdum et malesuada fames ac ante ipsum
          primis in faucibus. Vestibulum ultrices risus at arcu vulputate, sit
          amet interdum tortor sagittis. Nulla luctus urna ut ante congue
          eleifend. Quisque eu porta tortor. Etiam at molestie arcu. Maecenas
          vulputate odio ut mi tempor, eu ornare orci finibus. Integer nec nisi
          pulvinar, fringilla diam sit amet, elementum ipsum. Vestibulum
          consectetur elit sem, non ultricies lorem commodo in. Duis semper quam
          ligula, sed venenatis urna iaculis sed. Praesent sed arcu malesuada,
          auctor est eget, feugiat lacus. In orci tellus, molestie ut arcu et,
          condimentum semper tellus. Proin congue non metus malesuada tincidunt.
          Integer ullamcorper eget arcu vestibulum vehicula. Vivamus a dui sit
          amet velit vehicula tristique. Sed et lorem at justo volutpat
          suscipit. Aenean pharetra velit vel enim scelerisque, ac mattis eros
          egestas. Maecenas velit massa, facilisis eget quam vel, lacinia varius
          nisl.
        </p>

        <h2>Something here</h2>
        <p>
          Aliquam non lorem ut ex aliquet lacinia. Aenean commodo sed felis ac
          semper. Aliquam erat volutpat. Mauris ac egestas diam. Phasellus
          consectetur urna mi, sed semper erat facilisis id. Quisque commodo,
          diam eu ullamcorper venenatis, nunc velit porta massa, ut porta mi
          metus et ex. Donec imperdiet nisl enim. Duis id convallis ex. Fusce
          euismod velit id leo eleifend, vel tempor lorem interdum. Mauris
          pellentesque rhoncus ligula, ut gravida leo pulvinar at. Class aptent
          taciti sociosqu ad litora torquent per conubia nostra, per inceptos
          himenaeos. Donec semper non sapien et consectetur. Aliquam ac finibus
          leo. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce
          facilisis massa in lorem elementum tempor. Vestibulum non pellentesque
          ante, ac placerat purus. Maecenas accumsan lorem ac dui dapibus, eget
          sollicitudin mauris consectetur. Sed a urna ex. Sed vitae sagittis
          ante, a tristique urna. Nam sit amet dolor ac metus rutrum vehicula id
          non mauris. Aenean viverra laoreet elit, vitae accumsan lorem aliquet
          et. Donec non odio turpis. Quisque diam purus, egestas convallis
          sagittis eu, finibus at ligula. Vestibulum quis dolor molestie,
          feugiat ligula eget, rutrum odio. Curabitur non metus augue. Aliquam
          sit amet arcu dictum, lacinia eros ut, pellentesque nisl. Morbi in
          nisi nec velit vulputate iaculis ut a sapien. Maecenas tempus, tortor
          tristique ornare accumsan, quam diam pretium lorem, et dictum nulla
          nulla imperdiet odio. Nullam bibendum, risus eget faucibus pretium,
          dolor mauris posuere nulla, sit amet semper nisi tellus ut dolor.
          Mauris blandit, elit in mattis dictum, mauris mi vestibulum nunc, ac
          vulputate neque dolor vel mi. Curabitur vitae nibh at metus dapibus
          consequat quis a ipsum. Mauris egestas congue purus, at congue tellus.
          Vestibulum aliquet pellentesque tincidunt. Vestibulum ante ipsum
          primis in faucibus orci luctus et ultrices posuere cubilia curae;
          Integer et tempus ipsum. Aliquam id elementum magna. Integer non ante
          id massa pharetra iaculis. Mauris ullamcorper eu enim non accumsan.
          Aliquam fringilla elementum sapien vitae hendrerit. In dui nisi,
          facilisis scelerisque mi in, elementum suscipit est. Nunc quis velit
          magna. Pellentesque porttitor augue nisi, tincidunt consectetur libero
          lobortis eget. Integer vel vulputate augue, ut cursus ex. Aenean
          ultricies nulla eget semper tempus. Mauris consectetur massa ipsum, ut
          ullamcorper risus cursus et. Nunc accumsan sollicitudin orci vel
          posuere. Nulla ut lectus quis ligula vulputate ornare. Sed sit amet
          vestibulum enim, et ultrices turpis. Nam tempus efficitur quam euismod
          posuere. Vestibulum varius magna eu eros mattis, eu efficitur ex
          tempor. Etiam rutrum lacinia lacus, vitae dignissim velit feugiat sit
          amet. Cras et eleifend felis, nec sollicitudin ante. Curabitur
          facilisis eu metus interdum dictum. Nunc venenatis aliquam nulla sit
          amet scelerisque. Quisque erat enim, dictum eu mattis sit amet,
          laoreet finibus sem. Cras suscipit, lectus sit amet luctus sagittis,
          enim mi facilisis est, sed varius sem elit vitae sem.
        </p>

        <h2>Something else here</h2>
        <p>
          Aliquam non lorem ut ex aliquet lacinia. Aenean commodo sed felis ac
          semper. Aliquam erat volutpat. Mauris ac egestas diam. Phasellus
          consectetur urna mi, sed semper erat facilisis id. Quisque commodo,
          diam eu ullamcorper venenatis, nunc velit porta massa, ut porta mi
          metus et ex. Donec imperdiet nisl enim. Duis id convallis ex. Fusce
          euismod velit id leo eleifend, vel tempor lorem interdum. Mauris
          pellentesque rhoncus ligula, ut gravida leo pulvinar at. Class aptent
          taciti sociosqu ad litora torquent per conubia nostra, per inceptos
          himenaeos. Donec semper non sapien et consectetur. Aliquam ac finibus
          leo. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce
          facilisis massa in lorem elementum tempor. Vestibulum non pellentesque
          ante, ac placerat purus. Maecenas accumsan lorem ac dui dapibus, eget
          sollicitudin mauris consectetur. Sed a urna ex. Sed vitae sagittis
          ante, a tristique urna. Nam sit amet dolor ac metus rutrum vehicula id
          non mauris. Aenean viverra laoreet elit, vitae accumsan lorem aliquet
          et. Donec non odio turpis. Quisque diam purus, egestas convallis
          sagittis eu, finibus at ligula. Vestibulum quis dolor molestie,
          feugiat ligula eget, rutrum odio. Curabitur non metus augue. Aliquam
          sit amet arcu dictum, lacinia eros ut, pellentesque nisl. Morbi in
          nisi nec velit vulputate iaculis ut a sapien. Maecenas tempus, tortor
          tristique ornare accumsan, quam diam pretium lorem, et dictum nulla
          nulla imperdiet odio. Nullam bibendum, risus eget faucibus pretium,
          dolor mauris posuere nulla, sit amet semper nisi tellus ut dolor.
          Mauris blandit, elit in mattis dictum, mauris mi vestibulum nunc, ac
          vulputate neque dolor vel mi. Curabitur vitae nibh at metus dapibus
          consequat quis a ipsum. Mauris egestas congue purus, at congue tellus.
          Vestibulum aliquet pellentesque tincidunt. Vestibulum ante ipsum
          primis in faucibus orci luctus et ultrices posuere cubilia curae;
          Integer et tempus ipsum. Aliquam id elementum magna. Integer non ante
          id massa pharetra iaculis. Mauris ullamcorper eu enim non accumsan.
          Aliquam fringilla elementum sapien vitae hendrerit. In dui nisi,
          facilisis scelerisque mi in, elementum suscipit est. Nunc quis velit
          magna. Pellentesque porttitor augue nisi, tincidunt consectetur libero
          lobortis eget. Integer vel vulputate augue, ut cursus ex. Aenean
          ultricies nulla eget semper tempus. Mauris consectetur massa ipsum, ut
          ullamcorper risus cursus et. Nunc accumsan sollicitudin orci vel
          posuere. Nulla ut lectus quis ligula vulputate ornare. Sed sit amet
          vestibulum enim, et ultrices turpis. Nam tempus efficitur quam euismod
          posuere. Vestibulum varius magna eu eros mattis, eu efficitur ex
          tempor. Etiam rutrum lacinia lacus, vitae dignissim velit feugiat sit
          amet. Cras et eleifend felis, nec sollicitudin ante. Curabitur
          facilisis eu metus interdum dictum. Nunc venenatis aliquam nulla sit
          amet scelerisque. Quisque erat enim, dictum eu mattis sit amet,
          laoreet finibus sem. Cras suscipit, lectus sit amet luctus sagittis,
          enim mi facilisis est, sed varius sem elit vitae sem.
        </p>
      </div>
      <Footer />
      <TrackUserHistory
        type={sessionStorage.getItem("type")}
        id={sessionStorage.getItem("id")}
        pathname={location.pathname}
        event="login"
      />
    </>
  );
}

export default PrivacyPolicy;
