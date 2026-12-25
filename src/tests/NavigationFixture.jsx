import {useNavigate} from "react-router-dom";

// Give component event handlers the same navigation function their page uses.
export const NavigationFixture = ({renderPage}) => renderPage(useNavigate());
