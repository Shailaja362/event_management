export interface EventItem {
id: string;
title: string;
description: string;
date: string;
createdBy: string;
registered:boolean;
}

export interface EventRegisteredItem {
id: string;
title: string;
description: string;
date: string;
createdBy: string;
registered?:boolean;
registeredUsers?:string[];
}
