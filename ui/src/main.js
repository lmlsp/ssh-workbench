import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import Workspace from './Workspace.vue';
import { applyWorkspace, workspacePreset } from './appearance.js';
import './workspace.css';
import './desktop.css';
import "./cove-shell.css";
import "./cove-login.css";
import './cove-restored.css';
import './secondary-select.css';
import './pages-restore.css';
import { installSecondarySelects } from './secondary-select.js';
import { installCoveMaterials } from './cove-material.js';
import { installDesktop } from './desktop.js';

function mountWorkspace() {
  const controls = window.workbenchControls;
  if (!controls) return;
  const terminals = document.querySelector('.terminal-stack');
  const tabs = document.querySelector('#terminal-tabs');
  const layout = document.querySelector('.terminal-desk');
  const toolbar = document.querySelector('.terminal-toolbar');
  const title = document.querySelector('#view-terminal .page-heading');
  const empty = document.querySelector('#terminal-empty');

  window.workbenchDesktop=installDesktop(controls);
  const stage=document.getElementById('workspace');
  const modalHomes=new Map([...document.querySelectorAll('body > dialog')].map(dialog=>{
    const anchor=document.createComment('WorkBench dialog home');
    dialog.before(anchor);return [dialog,anchor];
  }));
  document.addEventListener('fullscreenchange',()=>{
    for(const [dialog,anchor] of modalHomes){
      const place=()=>{
        if(document.fullscreenElement===stage)stage.append(dialog);
        else anchor.after(dialog);
      };
      if(dialog.open)dialog.addEventListener('close',place,{once:true});
      else place();
    }
  });
  applyWorkspace();
  createApp(Workspace, { controls, terminals, tabs }).use(PrimeVue, {
    ripple: false,
    theme: { preset: workspacePreset(), options: { darkModeSelector: '.theme-dark' } },
  }).mount('#aura-workspace');

  // Keep the established controllers' DOM anchors, even when the new controls take their place.
  for (const element of [layout, toolbar, title, empty]) element.classList.add('aura-legacy');
  document.documentElement.classList.add('has-aura','wb-desktop');
  installCoveMaterials();
  installSecondarySelects(document);
}
if (window.workbenchControls) mountWorkspace();
else window.addEventListener('workbench:controls-ready', mountWorkspace, { once: true });
