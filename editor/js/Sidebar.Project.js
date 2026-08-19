const logger = console;
import { UISpan } from './libs/ui.js';

import { SidebarProjectApp } from './Sidebar.Project.App.js';
import { SidebarProjectRenderer } from './Sidebar.Project.Renderer.js';
import { SidebarProjectResources } from './Sidebar.Project.Resources.js';

function SidebarProject( editor ) {
logger.debug(`>>> Entering SidebarProject(editor=${editor})`);

	const container = new UISpan();
	logger.debug(`SidebarProject(editor=${editor}): container → ${container}`);

	container.add( new SidebarProjectRenderer( editor ) );

	container.add( new SidebarProjectApp( editor ) );

	container.add( new SidebarProjectResources( editor ) );

	logger.debug(`<<< Exiting SidebarProject(editor=${editor})`);
	return container;

}

export { SidebarProject };
