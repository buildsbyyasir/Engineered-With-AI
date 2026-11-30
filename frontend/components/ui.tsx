"use client";
import type { ReactNode } from "react";
import { LoaderCircle, Plus } from "lucide-react";
export function Button({children,onClick,type="button",disabled=false,variant="primary",className=""}:{children:ReactNode;onClick?:()=>void;type?:"button"|"submit";disabled?:boolean;variant?:"primary"|"secondary"|"ghost"|"danger";className?:string}){return <button type={type} onClick={onClick} disabled={disabled} className={`button button-${variant} ${className}`}>{children}</button>}
export function PageAction({onClick,children="Add new"}:{onClick:()=>void;children?:ReactNode}){return <Button onClick={onClick}><Plus size={16}/>{children}</Button>}
export function Loading(){return <div className="inline-loading"><LoaderCircle className="spin" size={18}/> Loading data…</div>}
export function EmptyState({title,description}:{title:string;description:string}){return <div className="empty-state"><div className="empty-icon">✦</div><b>{title}</b><p>{description}</p></div>}
export function ErrorMessage({children}:{children:ReactNode}){return <div className="error-message">{children}</div>}
export function Modal({title,children,onClose}:{title:string;children:ReactNode;onClose:()=>void}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section className="modal"><header><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close">×</button></header>{children}</section></div>}
export function Field({label,children}:{label:string;children:ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
